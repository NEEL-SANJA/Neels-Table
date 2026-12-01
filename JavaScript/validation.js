document.addEventListener("DOMContentLoaded", function () {
    const forms = document.querySelectorAll("form");
    forms.forEach(function (form) {
        form.addEventListener("submit", function (event) {
            if (!form.checkValidity()) {
                event.preventDefault();
                form.reportValidity();
                return;
            }
            const mobile = form.querySelector('input[id="bmobile"], input[id="omobile"], input[id="signupMobile"], input[type="tel"]');
            if (mobile && !/^[0-9]{10}$/.test(mobile.value.trim())) {
                event.preventDefault();
                mobile.setCustomValidity("Please enter a valid 10-digit mobile number.");
                mobile.reportValidity();
                mobile.addEventListener("input", function () { mobile.setCustomValidity(""); }, { once: true });
                return;
            }
            const bookingDate = form.querySelector("#bdate");
            if (bookingDate && bookingDate.value) {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const selectedDate = new Date(bookingDate.value + "T00:00:00");
                if (selectedDate < today) {
                    event.preventDefault();
                    bookingDate.setCustomValidity("Please choose today or a future date.");
                    bookingDate.reportValidity();
                    bookingDate.addEventListener("input", function () { bookingDate.setCustomValidity(""); }, { once: true });
                    return;
                }
            }
            const passwordFields = form.querySelectorAll('input[type="password"]');
            if (passwordFields.length > 1 && passwordFields[0].value !== passwordFields[1].value) {
                event.preventDefault();
                passwordFields[1].setCustomValidity("Passwords do not match.");
                passwordFields[1].reportValidity();
                passwordFields[1].addEventListener("input", function () { passwordFields[1].setCustomValidity(""); }, { once: true });
                return;
            }
           event.preventDefault();

            const page = window.location.pathname.toLowerCase();

            let successMessage = "Your details have been submitted successfully!";

            if (page.includes("login")) {
                successMessage = "Login successful!";
            }
            else if (page.includes("signup")) {
                successMessage = "Your account has been created successfully!";
            }
            else if (page.includes("booking")) {
                successMessage = "Your table has been booked successfully!";
            }
            else if (page.includes("checkout")) {
                successMessage = "Your order has been placed successfully!";
            }
            else if (page.includes("contact")) {
                successMessage = "Your message has been sent successfully!";
            }
            else if (page.includes("profile")) {
                successMessage = "Your profile has been updated successfully!";
            }

            let status = form.querySelector("#sent");

            if (!status) {
                status = document.createElement("p");
                status.className = "notice success";
                status.setAttribute("role", "status");
                form.appendChild(status);
            }

            status.textContent = successMessage;
            status.hidden = false;

        });

    });

});
