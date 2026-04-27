// IMAGE DATASET (12 high-quality images with categories)
const imagesData = [
    { id: 1, src: "https://picsum.photos/id/104/500/400", category: "nature", title: "Misty Waterfall", description: "Serene nature cascade" },
    { id: 2, src: "https://picsum.photos/id/106/500/400", category: "nature", title: "Flower Field", description: "Colorful blossoms" },
    { id: 3, src: "https://picsum.photos/id/15/500/400", category: "nature", title: "Forest Path", description: "Mystical woods" },
    { id: 4, src: "https://picsum.photos/id/21/500/400", category: "nature", title: "Waterfall", description: "Powerful stream" },
    { id: 5, src: "https://picsum.photos/id/96/500/400", category: "city", title: "Urban Night", description: "Neon city lights" },
    { id: 6, src: "https://picsum.photos/id/91/500/400", category: "city", title: "Metropolis", description: "Busy downtown" },
    { id: 7, src: "https://picsum.photos/id/20/500/400", category: "city", title: "Coffee Shop", description: "Cozy urban corner" },
    { id: 8, src: "https://picsum.photos/id/26/500/400", category: "portrait", title: "Creative Mind", description: "Artistic portrait" },
    { id: 9, src: "https://picsum.photos/id/64/500/400", category: "portrait", title: "Deep Gaze", description: "Emotive expression" },
    { id: 10, src: "https://picsum.photos/id/169/500/400", category: "abstract", title: "Geometric Dreams", description: "Abstract shapes" },
    { id: 11, src: "https://picsum.photos/id/175/500/400", category: "abstract", title: "Color Splash", description: "Vibrant abstract" },
    { id: 12, src: "https://picsum.photos/id/29/500/400", category: "city", title: "City Architecture", description: "Modern structures" }
];

// Global state
let currentFilter = "all";
let currentPage = 1;
const itemsPerPage = 6;
let filteredImages = [...imagesData];
let currentLightboxIndex = 0;
let lightboxImagesList = [];

// DOM elements
const galleryGrid = document.getElementById("galleryGrid");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const currentPageSpan = document.getElementById("currentPage");
const totalPagesSpan = document.getElementById("totalPages");
const itemsInfo = document.getElementById("itemsInfo");
const loadingOverlay = document.getElementById("loadingOverlay");
const lightboxModal = document.getElementById("lightboxModal");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCounter = document.getElementById("lightboxCounter");
const closeLbBtn = document.getElementById("closeLbBtn");
const lbPrevBtn = document.getElementById("lbPrevBtn");
const lbNextBtn = document.getElementById("lbNextBtn");

// Helper: Show/Hide Loading
function showLoading(show) {
    if (show) loadingOverlay.classList.add("active");
    else loadingOverlay.classList.remove("active");
}

// Filter images based on category
function applyFilter() {
    if (currentFilter === "all") {
        filteredImages = [...imagesData];
    } else {
        filteredImages = imagesData.filter(img => img.category === currentFilter);
    }
    currentPage = 1;
    renderGallery();
}

// Render gallery with pagination
function renderGallery() {
    showLoading(true);
    setTimeout(() => {
        const start = (currentPage - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        const paginatedItems = filteredImages.slice(start, end);
        const totalPages = Math.ceil(filteredImages.length / itemsPerPage);

        // update pagination UI
        currentPageSpan.textContent = currentPage;
        totalPagesSpan.textContent = totalPages || 1;
        itemsInfo.textContent = `Showing ${start + 1}-${Math.min(end, filteredImages.length)} of ${filteredImages.length} images`;

        if (paginatedItems.length === 0) {
            galleryGrid.innerHTML = `<div class="no-results"><i class="fas fa-images"></i> No images in this category. Try another filter! 🌟</div>`;
            showLoading(false);
            return;
        }

        // generate cards with smooth stagger animation
        galleryGrid.innerHTML = paginatedItems.map((item, idx) => `
            <div class="gallery-item" data-id="${item.id}" data-category="${item.category}" style="animation-delay: ${idx * 0.05}s">
                <img src="${item.src}" alt="${item.title}" loading="lazy">
                <div class="overlay-info">
                    <span>${item.title}</span>
                    <span><i class="fas ${getCategoryIcon(item.category)}"></i> ${item.category}</span>
                </div>
            </div>
        `).join("");

        // attach click listeners to cards
        document.querySelectorAll(".gallery-item").forEach(card => {
            card.addEventListener("click", (e) => {
                const id = parseInt(card.dataset.id);
                openLightboxById(id);
            });
        });
        showLoading(false);
    }, 200);
}

function getCategoryIcon(cat) {
    switch (cat) {
        case "nature": return "fa-leaf";
        case "city": return "fa-building";
        case "portrait": return "fa-user";
        case "abstract": return "fa-palette";
        default: return "fa-image";
    }
}

// Open Lightbox with specific image id
function openLightboxById(id) {
    // rebuild filtered list based on current filter context (so navigation stays in filtered category)
    lightboxImagesList = filteredImages.map(img => img);
    currentLightboxIndex = lightboxImagesList.findIndex(img => img.id === id);
    if (currentLightboxIndex === -1) currentLightboxIndex = 0;
    updateLightboxContent();
    lightboxModal.classList.add("active");
    document.body.style.overflow = "hidden";
}

function updateLightboxContent() {
    if (!lightboxImagesList.length) return;
    const img = lightboxImagesList[currentLightboxIndex];
    lightboxImg.src = img.src;
    lightboxCaption.innerHTML = `<i class="fas fa-tag"></i> ${img.title} — ${img.description}`;
    lightboxCounter.textContent = `${currentLightboxIndex + 1} / ${lightboxImagesList.length}`;
}

function nextLightbox() {
    if (lightboxImagesList.length === 0) return;
    currentLightboxIndex = (currentLightboxIndex + 1) % lightboxImagesList.length;
    updateLightboxContent();
}

function prevLightbox() {
    if (lightboxImagesList.length === 0) return;
    currentLightboxIndex = (currentLightboxIndex - 1 + lightboxImagesList.length) % lightboxImagesList.length;
    updateLightboxContent();
}

function closeLightbox() {
    lightboxModal.classList.remove("active");
    document.body.style.overflow = "";
}

// Pagination controls
function goPrevPage() {
    const totalPages = Math.ceil(filteredImages.length / itemsPerPage);
    if (currentPage > 1) {
        currentPage--;
        renderGallery();
        scrollToTop();
    }
}

function goNextPage() {
    const totalPages = Math.ceil(filteredImages.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        renderGallery();
        scrollToTop();
    }
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Event Listeners
prevPageBtn.addEventListener("click", goPrevPage);
nextPageBtn.addEventListener("click", goNextPage);
closeLbBtn.addEventListener("click", closeLightbox);
lbPrevBtn.addEventListener("click", prevLightbox);
lbNextBtn.addEventListener("click", nextLightbox);

// Keyboard navigation for lightbox
document.addEventListener("keydown", (e) => {
    if (lightboxModal.classList.contains("active")) {
        if (e.key === "ArrowLeft") {
            prevLightbox();
            e.preventDefault();
        } else if (e.key === "ArrowRight") {
            nextLightbox();
            e.preventDefault();
        } else if (e.key === "Escape") {
            closeLightbox();
            e.preventDefault();
        }
    } else {
        // optional: keyboard pagination when not in lightbox (Ctrl+Arrow)
        if (e.ctrlKey && e.key === "ArrowLeft") {
            goPrevPage();
        } else if (e.ctrlKey && e.key === "ArrowRight") {
            goNextPage();
        }
    }
});

// Filter buttons logic
const filterBtns = document.querySelectorAll(".filter-btn");
filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        const filterValue = btn.dataset.filter;
        currentFilter = filterValue;
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        applyFilter();
    });
});

// Close lightbox clicking on background
lightboxModal.addEventListener("click", (e) => {
    if (e.target === lightboxModal) closeLightbox();
});

// initial render
applyFilter();

// Add image lazy loading and smooth loading finish
window.addEventListener("load", () => {
    console.log("Gallery ready — internship project loaded");
});