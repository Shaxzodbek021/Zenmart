(() => {
    const formNodes = document.querySelectorAll("[data-auth-form]");

    const showStatus = (card, message) => {
        const status = card?.querySelector("[data-auth-status]");
        if (!status) return;
        status.textContent = message;
        status.hidden = false;
    };

    formNodes.forEach((form) => {
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!form.reportValidity()) return;
            showStatus(form.closest(".auth_card"), form.dataset.previewMessage);
        });

        form.addEventListener("input", () => {
            const status = form.closest(".auth_card")?.querySelector("[data-auth-status]");
            if (status) status.hidden = true;
        });
    });

    document.querySelectorAll("[data-auth-action]").forEach((button) => {
        button.addEventListener("click", () => {
            const message = button.dataset.authAction === "reset"
                ? "Password recovery is not connected in this preview. Contact support@zenmart.com for help."
                : "Social sign-in is not connected in this preview.";
            showStatus(button.closest(".auth_card"), message);
        });
    });
})();
