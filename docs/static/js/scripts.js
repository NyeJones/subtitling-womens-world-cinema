document.addEventListener("DOMContentLoaded", function () {
    const navbar = document.querySelector(".site-navbar");

    if (!navbar) return;

    function updateNavbar() {
        navbar.classList.toggle("scrolled", window.scrollY > 50);
    }

    window.addEventListener("scroll", updateNavbar);
    updateNavbar();
});

document.addEventListener("DOMContentLoaded", function () {
    const contactForm = document.getElementById("contact-form");

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const subjectInput = document.getElementById("subject");
    const messageInput = document.getElementById("message");

    const contactStatus = document.getElementById("contact-status");

    const emailError = document.getElementById("email-error");

    const submitButton = document.getElementById("contact-submit");

    function validateForm() {
        let isValid = true;

        // Check all required fields
        const fields = [
            nameInput,
            emailInput,
            subjectInput,
            messageInput
        ];

        fields.forEach(function (field) {
            field.classList.remove("invalid");

            if (field.value.trim() === "") {
                field.classList.add("invalid");
                isValid = false;
            }
        });

        // Validate email address
        emailError.textContent = "";

        if (emailInput.value.trim() !== "" &&
            !emailInput.validity.valid) {

            emailInput.classList.add("invalid");
            emailError.textContent =
                "Please enter a valid email address.";

            isValid = false;
        }

        return isValid;
    }

    // Validate as the user types
    contactForm.addEventListener("input", function () {
        validateForm();

        // Enable button only when all fields are valid
        submitButton.disabled = !validateForm();
    });


    // Initial button state
    submitButton.disabled = true;

    // FORMINIT SUBMISSION
    const forminit = new Forminit();
    const FORM_ID = "4bolszoqgu2";
    let isSubmitting = false;

    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        if (isSubmitting) return;

        const honeypot =
            contactForm.querySelector('[name="_gotcha"]');

        if (honeypot && honeypot.value.trim() !== "") {
            contactForm.reset();
            return;
        }

        if (!validateForm() || !contactForm.checkValidity()) {
            contactForm.reportValidity();
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
        contactStatus.textContent = "";
        isSubmitting = true;

        try {
            const formData = new FormData(contactForm);

            // Verify Cloudflare Turnstile token exists
            const captchaToken = formData.get("cf-turnstile-response");

            if (!captchaToken) {
                contactStatus.textContent =
                    "Please complete the security verification.";

                isSubmitting = false;
                window.turnstile?.reset();
                submitButton.disabled = !validateForm();
                return;
            }

            const { data, error } =
                await forminit.submit(FORM_ID, formData);

            if (error) throw error;

            contactStatus.textContent =
                "Thank you! Your message has been sent.";

            contactForm.reset();

        } catch (error) {
            console.error("Form submission error:", error);

            contactStatus.textContent =
                "Sorry, your message could not be sent. Please try again.";

        } finally {
            window.turnstile?.reset();

            isSubmitting = false;

            submitButton.textContent = "Send message";
            
            submitButton.disabled = !validateForm();
        }
    });
});

