import http.server
import socketserver
import json
import os
import base64
import time
import threading
import urllib.request
from datetime import datetime, timedelta

PORT = int(os.environ.get("PORT", 8000))

# ==========================================
# НАЛАШТУВАННЯ TURBOSMS
# ==========================================
TURBOSMS_TOKEN = "21e86b301885b61c79d2bce796d32ab5e04ef973"
TURBOSMS_SENDER = "KrasaBarber"  # Стандартне тестове ім'я відправника на TurboSMS
# ==========================================

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def check_auth(self):
        auth_header = self.headers.get('Authorization')
        if auth_header is None:
            self.send_response(401)
            self.send_header('WWW-Authenticate', 'Basic realm="Admin Panel"')
            self.end_headers()
            self.wfile.write(b"Unauthorized access. Please login.")
            return False
        
        try:
            auth_type, encoded = auth_header.split(' ', 1)
            if auth_type.lower() == 'basic':
                decoded = base64.b64decode(encoded).decode('utf-8')
                username, password = decoded.split(':', 1)
                if username == 'nazar' and password == 'nazar9reva':
                    return True
        except Exception:
            pass
            
        self.send_response(401)
        self.send_header('WWW-Authenticate', 'Basic realm="Admin Panel"')
        self.end_headers()
        self.wfile.write(b"Invalid credentials.")
        return False

    def do_GET(self):
        # Захищаємо адмін-панель та API запитів
        if self.path == '/admin.html' or self.path == '/api/bookings':
            if not self.check_auth():
                return

        if self.path == '/api/bookings':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            bookings = []
            if os.path.exists('bookings.json'):
                try:
                    with open('bookings.json', 'r', encoding='utf-8') as f:
                        bookings = json.load(f)
                except Exception:
                    pass
            self.wfile.write(json.dumps(bookings).encode('utf-8'))
        else:
            super().do_GET()

    def do_POST(self):
        if self.path == '/api/booking':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                
                # Сохраняем запись в файл bookings.json
                bookings = []
                if os.path.exists('bookings.json'):
                    try:
                        with open('bookings.json', 'r', encoding='utf-8') as f:
                            bookings = json.load(f)
                    except Exception:
                        pass
                
                bookings.append(data)
                with open('bookings.json', 'w', encoding='utf-8') as f:
                    json.dump(bookings, f, ensure_ascii=False, indent=4)
                
                # Відправляємо миттєве СМС-підтвердження
                send_immediate_confirmation_sms(data['phone'], data['name'], data['date'], data['time'], data['service'])

                # Надсилаємо успішну відповідь
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                response = {"status": "success", "message": "Запис успішно додано до бази даних!"}
                self.wfile.write(json.dumps(response).encode('utf-8'))
                
                print(f"[API] Новий запис: {data['name']} ({data['phone']}) на {data['date']} о {data['time']}. Послуга: {data['service']}.")
            except Exception as e:
                self.send_response(400)
                self.end_headers()
                self.wfile.write(f"Помилка сервера: {str(e)}".encode('utf-8'))
                
        elif self.path == '/api/bookings/delete':
            # Захищаємо API видалення записів
            if not self.check_auth():
                return
            
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                target_index = int(data.get('index', -1))
                
                success = False
                if os.path.exists('bookings.json'):
                    with open('bookings.json', 'r', encoding='utf-8') as f:
                        bookings = json.load(f)
                    
                    if 0 <= target_index < len(bookings):
                        removed = bookings.pop(target_index)
                        with open('bookings.json', 'w', encoding='utf-8') as f:
                            json.dump(bookings, f, ensure_ascii=False, indent=4)
                        print(f"[API] Видалено запис: {removed['name']} ({removed['phone']}) на {removed['date']} о {removed['time']}.")
                        success = True
                
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"status": "success" if success else "error"}).encode('utf-8'))
            except Exception as e:
                self.send_response(400)
                self.end_headers()
                self.wfile.write(f"Помилка сервера: {str(e)}".encode('utf-8'))
                
        elif self.path == '/api/contact':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                
                # Сохраняем сообщение в файл contacts.json
                contacts = []
                if os.path.exists('contacts.json'):
                    try:
                        with open('contacts.json', 'r', encoding='utf-8') as f:
                            contacts = json.load(f)
                    except Exception:
                        pass
                
                contacts.append(data)
                with open('contacts.json', 'w', encoding='utf-8') as f:
                    json.dump(contacts, f, ensure_ascii=False, indent=4)
                
                # Надсилаємо успішну відповідь
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                response = {"status": "success", "message": "Повідомлення успішно отримано!"}
                self.wfile.write(json.dumps(response).encode('utf-8'))
                
                print(f"[API] Отримано звернення від {data['name']} ({data['phone']}): {data['message']}")
            except Exception as e:
                self.send_response(400)
                self.end_headers()
                self.wfile.write(f"Помилка сервера: {str(e)}".encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()

def sms_scheduler_loop():
    while True:
        try:
            if os.path.exists('bookings.json'):
                with open('bookings.json', 'r', encoding='utf-8') as f:
                    bookings = json.load(f)
                
                updated = False
                now = datetime.now()
                
                for b in bookings:
                    if b.get('reminder_sent'):
                        continue
                    
                    try:
                        # Парсимо дату та час запису (наприклад, "2026-07-30" та "14:00")
                        appointment_str = f"{b['date']} {b['time']}"
                        appointment_dt = datetime.strptime(appointment_str, "%Y-%m-%d %H:%M")
                        
                        # Рахуємо різницю в часі
                        time_diff = appointment_dt - now
                        
                        # Якщо до запису залишилося від 1 години 50 хвилин до 2 годин 10 хвилин
                        # (діапазон береться з запасом, оскільки цикл перевірки запускається кожну хвилину)
                        if timedelta(hours=1, minutes=50) <= time_diff <= timedelta(hours=2, minutes=10):
                            send_sms_notification(b['phone'], b['name'], b['date'], b['time'], b['service'])
                            b['reminder_sent'] = True
                            updated = True
                    except Exception:
                        pass
                
                if updated:
                    with open('bookings.json', 'w', encoding='utf-8') as f:
                        json.dump(bookings, f, ensure_ascii=False, indent=4)
        except Exception as e:
            print(f"[SMS Scheduler Error] {str(e)}")
        
        time.sleep(60)

def send_via_turbosms(phone, message):
    if not TURBOSMS_TOKEN or TURBOSMS_TOKEN == "ВАШ_API_ТОКЕН_З_TURBOSMS":
        return
        
    url = "https://api.turbosms.ua/message/send.json"
    headers = {
        "Authorization": f"Bearer {TURBOSMS_TOKEN}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "recipients": [phone],
        "sms": {
            "sender": TURBOSMS_SENDER,
            "text": message
        }
    }
    
    try:
        req = urllib.request.Request(
            url, 
            data=json.dumps(payload).encode('utf-8'), 
            headers=headers, 
            method='POST'
        )
        with urllib.request.urlopen(req) as response:
            res_data = response.read().decode('utf-8')
            print(f"[TURBOSMS RESPONSE] {res_data}")
    except Exception as e:
        print(f"[TURBOSMS ERROR] Не вдалося надіслати СМС через шлюз: {str(e)}")

def send_immediate_confirmation_sms(phone, name, date, time_val, service):
    message = f"Привіт, {name}! Ви успішно записались на {date} о {time_val} (послуга: {service}). Ми нагадаємо вам про візит за 2 години до його початку!"
    
    # Симуляція відправки
    print(f"\n[SMS GATEWAY] --- НАДСИЛАННЯ ПІДТВЕРДЖЕННЯ ЗАПИСУ (НЕГАЙНО) ---")
    print(f"Кому: {phone}")
    print(f"Текст: {message}")
    print(f"-----------------------------------------------------------\n")
    
    # Реальна відправка через TurboSMS
    send_via_turbosms(phone, message)

def send_sms_notification(phone, name, date, time_val, service):
    message = f"Привіт, {name}! Нагадуємо про ваш запис у KrasaBarbera сьогодні о {time_val} (послуга: {service}). Чекаємо на вас!"
    
    # Симуляція відправки (виведення в консоль сервера)
    print(f"\n[SMS GATEWAY] --- НАДСИЛАННЯ СМС НАГАДУВАННЯ ---")
    print(f"Кому: {phone}")
    print(f"Текст: {message}")
    print(f"-------------------------------------------------\n")
    
    # Реальна відправка через TurboSMS
    send_via_turbosms(phone, message)

if __name__ == '__main__':
    # Запускаємо фоновий планувальник СМС-нагадувань
    sms_thread = threading.Thread(target=sms_scheduler_loop, daemon=True)
    sms_thread.start()

    # Перенаправляємо виведення в консоль
    print("=" * 60)
    print(f" Локальний веб-сервер KrasaBarbera запущений!")
    print(f" Відкрийте в браузері: http://localhost:{PORT}")
    print(" Для зупинки натисніть Ctrl + C")
    print("=" * 60)
    
    # Позволяет повторно использовать порт сразу после закрытия
    socketserver.TCPServer.allow_reuse_address = True
    
    with socketserver.TCPServer(("", PORT), CustomHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nСервер зупинено.")
