(() => {
    const carouselConfigs = [
        { section: ".selling_product_frame", wrapper: ".product_wrapper", track: ".product_boxes", item: ".product_box", pagination: true },
        { section: ".tv_frame", wrapper: ".tv_wrapper", track: ".tv_product_boxes", item: ".tv_product_box", pagination: true },
    ];

    const makeKeyboardButton = (element, label) => {
        element.setAttribute("role", "button");
        element.setAttribute("tabindex", "0");
        element.setAttribute("aria-label", label);
    };

    function setupCarousel(config) {
        const section = document.querySelector(config.section);
        const wrapper = section?.querySelector(config.wrapper);
        const track = wrapper?.querySelector(config.track);
        if (!section || !wrapper || !track) return;

        const items = Array.from(track.querySelectorAll(`:scope > ${config.item}`));
        if (items.length < 2) return;

        const viewport = document.createElement("div");
        viewport.className = "carousel_viewport";
        viewport.setAttribute("tabindex", "0");
        viewport.setAttribute("aria-label", `${section.querySelector(".category_top span, .event_title")?.textContent.trim() || "Products"} carousel`);
        track.classList.add("carousel_track");
        track.parentNode.insertBefore(viewport, track);
        viewport.appendChild(track);

        const arrows = Array.from(wrapper.querySelectorAll(":scope > .next_prev_box"));
        const previousButton = arrows[0];
        const nextButton = arrows[1];
        if (previousButton) makeKeyboardButton(previousButton, "Previous products");
        if (nextButton) makeKeyboardButton(nextButton, "Next products");

        const pagination = config.pagination ? section.querySelector(".pagination_main") : null;
        const dotsBox = pagination?.querySelector(".pagination_dot");
        const pageArrows = pagination ? Array.from(pagination.querySelectorAll(":scope > img")) : [];
        if (pageArrows[0]) makeKeyboardButton(pageArrows[0], "Previous products");
        if (pageArrows[1]) makeKeyboardButton(pageArrows[1], "Next products");

        const state = { viewport, items, dotsBox, previousButton, nextButton, pageArrows, currentIndex: 0, maxIndex: 0, step: 1 };

        const measure = () => {
            const first = items[0];
            const style = getComputedStyle(first);
            state.step = first.getBoundingClientRect().width + (parseFloat(style.marginRight) || 0);
            const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
            state.maxIndex = state.step ? Math.ceil(maxScroll / state.step) : 0;
            state.currentIndex = Math.min(state.maxIndex, Math.round(viewport.scrollLeft / state.step));
            renderDots();
            updateControls();
        };

        const renderDots = () => {
            if (!dotsBox) return;
            dotsBox.replaceChildren();
            for (let index = 0; index <= state.maxIndex; index += 1) {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = "dot";
                dot.setAttribute("aria-label", `Show product group ${index + 1}`);
                dot.setAttribute("aria-current", index === state.currentIndex ? "true" : "false");
                const center = document.createElement("div");
                center.setAttribute("aria-hidden", "true");
                dot.append(center);
                dot.addEventListener("click", () => goTo(index));
                dotsBox.append(dot);
            }
        };

        const updateControls = () => {
            state.currentIndex = Math.min(state.maxIndex, Math.max(0, Math.round(viewport.scrollLeft / state.step)));
            const atStart = viewport.scrollLeft <= 1;
            const atEnd = viewport.scrollLeft >= viewport.scrollWidth - viewport.clientWidth - 1;
            [state.previousButton, state.pageArrows[0]].filter(Boolean).forEach((button) => button.setAttribute("aria-disabled", String(atStart)));
            [state.nextButton, state.pageArrows[1]].filter(Boolean).forEach((button) => button.setAttribute("aria-disabled", String(atEnd)));
            dotsBox?.querySelectorAll(".dot").forEach((dot, index) => {
                const active = index === state.currentIndex;
                dot.classList.toggle("active", active);
                dot.setAttribute("aria-current", String(active));
            });
        };

        const goTo = (index) => {
            state.currentIndex = Math.min(state.maxIndex, Math.max(0, index));
            viewport.scrollTo({ left: Math.min(state.currentIndex * state.step, viewport.scrollWidth - viewport.clientWidth), behavior: "smooth" });
            updateControls();
        };

        const bindArrow = (button, direction) => {
            if (!button) return;
            button.addEventListener("click", () => goTo(state.currentIndex + direction));
            button.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    goTo(state.currentIndex + direction);
                }
            });
        };

        bindArrow(previousButton, -1);
        bindArrow(pageArrows[0], -1);
        bindArrow(nextButton, 1);
        bindArrow(pageArrows[1], 1);
        viewport.addEventListener("scroll", updateControls, { passive: true });
        viewport.addEventListener("keydown", (event) => {
            if (event.key === "ArrowRight") goTo(state.currentIndex + 1);
            if (event.key === "ArrowLeft") goTo(state.currentIndex - 1);
        });
        window.addEventListener("resize", measure);
        measure();
    }

    carouselConfigs.forEach(setupCarousel);

    const searchInput = document.querySelector(".navbar_frame .nav_search_frame .search_box input");
    const searchButton = document.querySelector(".navbar_frame .nav_search_frame .search_icon_box");
    if (searchInput && searchButton) {
        const openSearch = () => {
            const query = searchInput.value.trim();
            if (query) window.location.href = `./Product/all.html?q=${encodeURIComponent(query)}`;
        };
        searchButton.setAttribute("role", "button");
        searchButton.setAttribute("tabindex", "0");
        searchButton.setAttribute("aria-label", "Search products");
        searchButton.addEventListener("click", openSearch);
        searchButton.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openSearch();
            }
        });
        searchInput.addEventListener("keydown", (event) => {
            if (event.key === "Enter") openSearch();
        });
    }
})();
