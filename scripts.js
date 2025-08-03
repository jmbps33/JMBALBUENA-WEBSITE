// Global variables
        let cart = [];
        let currentMonth = new Date().getMonth();
        let currentYear = new Date().getFullYear();
        let holidayYear = new Date().getFullYear();

        // Initialize
        document.addEventListener('DOMContentLoaded', function() {
            updateTime();
            setInterval(updateTime, 1000);
            generateCalendar();
            generateHolidays();
            showSection('jmb');
        });

        // Time functions
        function updateTime() {
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-PH', {
                timeZone: 'Asia/Manila',
                hour12: true,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            document.getElementById('current-time').textContent = timeString;
        }

        // Section navigation
        function showSection(section) {
            const sections = ['jmb-section', 'studio-section', 'gallery-section', 'calendar-section'];
            sections.forEach(s => {
                document.getElementById(s).classList.add('hidden');
            });
            document.getElementById(section + '-section').classList.remove('hidden');
            
            // Update nav buttons
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('ring-2', 'ring-white');
            });
            event.target.classList.add('ring-2', 'ring-white');
        }

        // Appointment booking functions
        function bookAppointment() {
            if (cart.length === 0) {
                alert('Please add items to your cart before booking an appointment.');
                return;
            }
            
            // Set minimum date to today
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('appointment-date').setAttribute('min', today);
            
            document.getElementById('appointment-modal').classList.remove('hidden');
        }

        function closeAppointment() {
            document.getElementById('appointment-modal').classList.add('hidden');
            // Clear form
            document.getElementById('appointment-date').value = '';
            document.getElementById('appointment-time').value = '';
            document.getElementById('appointment-service').value = '';
            document.getElementById('appointment-name').value = '';
            document.getElementById('appointment-phone').value = '';
            document.getElementById('appointment-notes').value = '';
        }

        function confirmAppointment() {
            const date = document.getElementById('appointment-date').value;
            const time = document.getElementById('appointment-time').value;
            const service = document.getElementById('appointment-service').value;
            const name = document.getElementById('appointment-name').value;
            const phone = document.getElementById('appointment-phone').value;
            const notes = document.getElementById('appointment-notes').value;

            // Validation
            if (!date || !time || !service || !name || !phone) {
                alert('Please fill in all required fields.');
                return;
            }

            // Phone number validation (basic)
            const phoneRegex = /^09\d{9}$/;
            if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
                alert('Please enter a valid Philippine mobile number (09XXXXXXXXX).');
                return;
            }

            // Format date for display
            const appointmentDate = new Date(date);
            const formattedDate = appointmentDate.toLocaleDateString('en-PH', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            // Convert 24-hour time to 12-hour format
            const timeObj = new Date(`2000-01-01T${time}:00`);
            const formattedTime = timeObj.toLocaleTimeString('en-PH', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });

            // Calculate total from cart
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

            // Create appointment summary
            let cartSummary = cart.map(item => `${item.name} (₱${item.price} x ${item.quantity})`).join('\n');

            const appointmentSummary = `
APPOINTMENT CONFIRMED!

Customer: ${name}
Phone: ${phone}
Date: ${formattedDate}
Time: ${formattedTime}
Service: ${service}

Items Ordered:
${cartSummary}

Total Amount: ₱${total}

${notes ? `Notes: ${notes}` : ''}

Thank you for booking with JMB Printing Services!
We will contact you to confirm your appointment.
            `;

            alert(appointmentSummary);

            // Clear cart and close modals
            cart = [];
            updateCartDisplay();
            closeAppointment();
            closeCart();
        }

        // Cart functions
        function addToCart(item, price) {
            const existingItem = cart.find(cartItem => cartItem.name === item);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ name: item, price: price, quantity: 1 });
            }
            updateCartDisplay();
            
            // Add animation to cart count
            const cartCount = document.getElementById('cart-count');
            cartCount.classList.add('cart-count');
            setTimeout(() => cartCount.classList.remove('cart-count'), 500);
        }

        function updateCartDisplay() {
            const cartCount = document.getElementById('cart-count');
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
        }

        function showCart() {
            const modal = document.getElementById('cart-modal');
            const cartItems = document.getElementById('cart-items');
            const cartTotal = document.getElementById('cart-total');
            
            cartItems.innerHTML = '';
            let total = 0;
            
            if (cart.length === 0) {
                cartItems.innerHTML = '<p class="text-gray-500 text-center">Your cart is empty</p>';
            } else {
                cart.forEach((item, index) => {
                    const itemTotal = item.price * item.quantity;
                    total += itemTotal;
                    
                    cartItems.innerHTML += `
                        <div class="flex justify-between items-center bg-gray-50 p-3 rounded">
                            <div>
                                <div class="font-medium">${item.name}</div>
                                <div class="text-sm text-gray-600">₱${item.price} x ${item.quantity}</div>
                            </div>
                            <div class="flex items-center space-x-2">
                                <span class="font-semibold">₱${itemTotal}</span>
                                <button onclick="removeFromCart(${index})" class="text-red-500 hover:text-red-700">🗑️</button>
                            </div>
                        </div>
                    `;
                });
            }
            
            cartTotal.textContent = `₱${total}`;
            modal.classList.remove('hidden');
        }

        function removeFromCart(index) {
            cart.splice(index, 1);
            updateCartDisplay();
            showCart();
        }

        function closeCart() {
            document.getElementById('cart-modal').classList.add('hidden');
        }

        function checkout() {
            if (cart.length === 0) {
                alert('Your cart is empty!');
                return;
            }
            
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            // Create detailed payment information
            let cartSummary = cart.map(item => `${item.name} (₱${item.price} x ${item.quantity} = ₱${item.price * item.quantity})`).join('\n');
            
            const paymentInfo = `
🛒 ORDER SUMMARY
${cartSummary}

💰 TOTAL AMOUNT: ₱${total}

💳 PAYMENT OPTIONS:

📱 GCASH PAYMENT:
• Name: Jorenz M. Balbuena
• Number: 09931109148
• Amount: ₱${total}

🏦 BPI BANK TRANSFER:
• Account Name: Jorenz M. Balbuena
• Account Number: 0909317916
• Amount: ₱${total}

📋 PAYMENT INSTRUCTIONS:
1. Send payment using GCash or BPI
2. Take a screenshot of your payment
3. Send the screenshot to: 09931109148
4. Include your order details in the message

Thank you for choosing JMB Printing Services!
We will process your order once payment is confirmed.
            `;

            alert(paymentInfo);
            cart = [];
            updateCartDisplay();
            closeCart();
        }

        // Calendar functions
        function generateCalendar() {
            const monthNames = ["January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"];
            
            document.getElementById('calendar-month').textContent = `${monthNames[currentMonth]} ${currentYear}`;
            
            const firstDay = new Date(currentYear, currentMonth, 1).getDay();
            const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
            
            const calendarDays = document.getElementById('calendar-days');
            calendarDays.innerHTML = '';
            
            // Empty cells for days before the first day of the month
            for (let i = 0; i < firstDay; i++) {
                calendarDays.innerHTML += '<div class="p-2"></div>';
            }
            
            // Days of the month
            for (let day = 1; day <= daysInMonth; day++) {
                const today = new Date();
                const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
                const dayClass = isToday ? 'bg-blue-600 text-white' : 'hover:bg-blue-100';
                
                calendarDays.innerHTML += `<div class="p-2 rounded cursor-pointer ${dayClass}">${day}</div>`;
            }
        }

        function changeMonth(direction) {
            currentMonth += direction;
            if (currentMonth > 11) {
                currentMonth = 0;
                currentYear++;
            } else if (currentMonth < 0) {
                currentMonth = 11;
                currentYear--;
            }
            generateCalendar();
        }

        // Holiday functions
        function calculateEaster(year) {
            // Algorithm to calculate Easter Sunday
            const a = year % 19;
            const b = Math.floor(year / 100);
            const c = year % 100;
            const d = Math.floor(b / 4);
            const e = b % 4;
            const f = Math.floor((b + 8) / 25);
            const g = Math.floor((b - f + 1) / 3);
            const h = (19 * a + b - d - g + 15) % 30;
            const i = Math.floor(c / 4);
            const k = c % 4;
            const l = (32 + 2 * e + 2 * i - h - k) % 7;
            const m = Math.floor((a + 11 * h + 22 * l) / 451);
            const month = Math.floor((h + l - 7 * m + 114) / 31);
            const day = ((h + l - 7 * m + 114) % 31) + 1;
            return new Date(year, month - 1, day);
        }

        function getPhilippineHolidays(year) {
            const easter = calculateEaster(year);
            const maundyThursday = new Date(easter);
            maundyThursday.setDate(easter.getDate() - 3);
            const goodFriday = new Date(easter);
            goodFriday.setDate(easter.getDate() - 2);
            
            // Get last Monday of August for National Heroes Day
            const lastMondayAugust = new Date(year, 7, 31); // August 31
            while (lastMondayAugust.getDay() !== 1) {
                lastMondayAugust.setDate(lastMondayAugust.getDate() - 1);
            }

            const holidays = [
                { name: "New Year's Day", date: new Date(year, 0, 1), type: "regular" },
                { name: "People Power Anniversary", date: new Date(year, 1, 25), type: "special" },
                { name: "Maundy Thursday", date: maundyThursday, type: "regular" },
                { name: "Good Friday", date: goodFriday, type: "regular" },
                { name: "Araw ng Kagitingan", date: new Date(year, 3, 9), type: "regular" },
                { name: "Labor Day", date: new Date(year, 4, 1), type: "regular" },
                { name: "Independence Day", date: new Date(year, 5, 12), type: "regular" },
                { name: "National Heroes Day", date: lastMondayAugust, type: "regular" },
                { name: "All Saints' Day", date: new Date(year, 10, 1), type: "special" },
                { name: "Bonifacio Day", date: new Date(year, 10, 30), type: "regular" },
                { name: "Christmas Day", date: new Date(year, 11, 25), type: "regular" },
                { name: "Rizal Day", date: new Date(year, 11, 30), type: "regular" }
            ];

            // Sort holidays by date
            holidays.sort((a, b) => a.date - b.date);
            return holidays;
        }

        function generateHolidays() {
            const holidays = getPhilippineHolidays(holidayYear);
            const holidaysList = document.getElementById('holidays-list');
            const holidayYearSpan = document.getElementById('holiday-year');
            
            holidayYearSpan.textContent = holidayYear;
            holidaysList.innerHTML = '';

            holidays.forEach((holiday, index) => {
                const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                
                const dateStr = `${monthNames[holiday.date.getMonth()]} ${holiday.date.getDate()}`;
                const typeColor = holiday.type === 'regular' ? 'text-red-600' : 'text-orange-600';
                const borderClass = index === holidays.length - 1 ? '' : 'border-b border-red-200';
                
                holidaysList.innerHTML += `
                    <div class="flex justify-between items-center py-2 ${borderClass}">
                        <span class="font-medium">${holiday.name}</span>
                        <span class="text-sm ${typeColor}">${dateStr}</span>
                    </div>
                `;
            });
        }

        function changeHolidayYear(direction) {
            holidayYear += direction;
            generateHolidays();
        }

        // Gallery functions
        function filterGallery(category) {
            const items = document.querySelectorAll('.gallery-item');
            const buttons = document.querySelectorAll('.gallery-filter-btn');
            
            // Update button styles
            buttons.forEach(btn => {
                if (btn.dataset.category === category) {
                    btn.classList.remove('bg-gray-200', 'text-gray-700');
                    btn.classList.add('bg-pink-600', 'text-white');
                } else {
                    btn.classList.remove('bg-pink-600', 'text-white');
                    btn.classList.add('bg-gray-200', 'text-gray-700');
                }
            });
            
            // Filter items
            items.forEach(item => {
                if (category === 'all' || item.dataset.category === category) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        }

        function openModal(title, description) {
            document.getElementById('modal-title').textContent = title;
            document.getElementById('modal-description').textContent = description;
            document.getElementById('gallery-modal').classList.remove('hidden');
        }

        function closeModal() {
            document.getElementById('gallery-modal').classList.add('hidden');
        }

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            // This would implement search functionality across services
            console.log('Searching for:', searchTerm);
        });
    </script>
<script>(function(){function c(){var b=a.contentDocument||a.contentWindow.document;if(b){var d=b.createElement('script');d.innerHTML="window.__CF$cv$params={r:'9693e18462076e7c',t:'MTc1NDIwMzgyOC4wMDAwMDA='};var a=document.createElement('script');a.nonce='';a.src='/cdn-cgi/challenge-platform/scripts/jsd/main.js';document.getElementsByTagName('head')[0].appendChild(a);";b.getElementsByTagName('head')[0].appendChild(d)}}if(document.body){var a=document.createElement('iframe');a.height=1;a.width=1;a.style.position='absolute';a.style.top=0;a.style.left=0;a.style.border='none';a.style.visibility='hidden';document.body.appendChild(a);if('loading'!==document.readyState)c();else if(window.addEventListener)document.addEventListener('DOMContentLoaded',c);else{var e=document.onreadystatechange||function(){};document.onreadystatechange=function(b){e(b);'loading'!==document.readyState&&(document.onreadystatechange=e,c())}}}})();