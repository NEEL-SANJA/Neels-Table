(function () {
    const SESSION_KEY = "neelsTableLoggedIn";
    const ACCOUNT_KEY = "neelsTableAccount";
    const currentPage = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    const publicPages = ["index.html", "login.html", "signup.html"];
    const isLoggedIn = () => sessionStorage.getItem(SESSION_KEY) === "true";
    const loginUrl = "login.html";

    if (!publicPages.includes(currentPage) && !isLoggedIn()) {
        sessionStorage.setItem("neelsTableReturnTo", currentPage);
        window.location.replace(loginUrl);
        return;
    }

    function updateHeader() {
        const nav = document.querySelector(".navin");
        if (!nav) return;
        const navLinks = nav.querySelector(".navlinks");
        let loginLink = nav.querySelector("[data-auth-login]");
        let cta = nav.querySelector("#authCta");
        if (!cta) {
            cta = nav.querySelector(".navin > a.btn");
            if (cta) cta.id = "authCta";
        }
        if (isLoggedIn()) {
            if (loginLink) loginLink.remove();
            if (cta) {
                cta.textContent = "Logout";
                cta.href = "#logout";
                cta.setAttribute("data-auth-logout", "true");
            }
        } else {
            if (navLinks && !loginLink && currentPage !== "login.html") {
                loginLink = document.createElement("a");
                loginLink.href = "login.html";
                loginLink.textContent = "Login";
                loginLink.setAttribute("data-auth-login", "true");
                navLinks.appendChild(loginLink);
            }
            if (cta) {
                cta.textContent = "Sign Up";
                cta.href = "signup.html";
                cta.removeAttribute("data-auth-logout");
            }
        }
    }

    document.addEventListener("click", function (event) {
        const logout = event.target.closest("[data-auth-logout]");
        if (logout) {
            event.preventDefault();
            sessionStorage.removeItem(SESSION_KEY);
            sessionStorage.removeItem("neelsTableUser");
            window.location.href = "index.html";
            return;
        }
        if (isLoggedIn()) return;
        const link = event.target.closest("a[href]");
        if (!link) return;
        const href = link.getAttribute("href");
        if (!href || href.startsWith("#") || /^(https?:|mailto:|tel:|javascript:)/i.test(href)) return;
        const target = href.split("/").pop().split("?")[0].toLowerCase();
        const protectedPages = ["menu.html", "booking.html", "cart.html", "orders.html", "about.html", "contact.html", "offers.html", "faq.html", "privacy.html", "checkout.html", "bill.html", "profile.html", "profile-saved.html", "order-success.html", "booking-success.html"];
        if (protectedPages.includes(target)) {
            event.preventDefault();
            const addButton = link.closest(".card.food") ? link : null;
            if (addButton && /add\s+to\s+cart/i.test(addButton.textContent)) {
                const card = addButton.closest(".card.food");
                const name = card.querySelector("h3")?.textContent.trim();
                const price = Number((card.querySelector(".price")?.textContent || "0").replace(/[^0-9.]/g, ""));
                const image = card.querySelector("img")?.getAttribute("src") || "";
                if (name && price) sessionStorage.setItem("neelsTablePendingCartItem", JSON.stringify({ name, price, image }));
                sessionStorage.setItem("neelsTableReturnTo", "cart.html");
            } else {
                sessionStorage.setItem("neelsTableReturnTo", target);
            }
            window.location.href = loginUrl;
        }
    }, true);

    document.addEventListener("DOMContentLoaded", function () {
        updateHeader();
        const loginForm = document.getElementById("loginForm");
        if (loginForm) loginForm.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!loginForm.reportValidity()) return;
            const email = document.getElementById("loginEmail").value.trim().toLowerCase();
            const password = document.getElementById("loginPassword").value;
            // Front-end-only demo login: credentials are validated in the browser, not sent to a server.
            sessionStorage.setItem(SESSION_KEY, "true");
            sessionStorage.setItem("neelsTableUser", email);
            const target = sessionStorage.getItem("neelsTableReturnTo") || "index.html";
            sessionStorage.removeItem("neelsTableReturnTo");
            window.location.href = target;
        });

        const signupForm = document.getElementById("signupForm");
        if (signupForm) signupForm.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!signupForm.reportValidity()) return;
            const password = document.getElementById("signupPassword").value;
            const confirm = document.getElementById("signupConfirm").value;
            if (password !== confirm) {
                document.getElementById("signupMessage").textContent = "Passwords do not match.";
                return;
            }
            const account = {
                name: document.getElementById("signupName").value.trim(),
                mobile: document.getElementById("signupMobile").value.trim(),
                email: document.getElementById("signupEmail").value.trim().toLowerCase()
            };
            localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
            sessionStorage.setItem(SESSION_KEY, "true");
            sessionStorage.setItem("neelsTableUser", account.email);
            window.location.href = "index.html";
        });
    });
})();
