async function getCategories() {
    try {
        const response = await fetch("http://localhost:5678/api/categories");
        const categories = await response.json();
        return categories;
    } catch (error) {
        console.error("Erreur lors de la récupération des catégories :", error);
    }
}

async function displayCategories() {
    const categories = await getCategories();
    const filtresContainer = document.querySelector(".filtres");

    if (!filtresContainer) return;

    const btnTous = document.createElement("button");
    btnTous.textContent = "Tous";
    btnTous.dataset.categoryId = "0";
    filtresContainer.appendChild(btnTous);

    if (categories) {
        categories.forEach(category => {
            const btn = document.createElement("button");
            btn.textContent = category.name;
            btn.dataset.categoryId = category.id;
            filtresContainer.appendChild(btn);
        });
    }
}

displayCategories();

async function getWorks() {
    try {
        const response = await fetch("http://localhost:5678/api/works");
        const works = await response.json();
        return works;
    } catch (error) {
        console.error("Erreur lors de la récupération des projets :", error);
    }
}

async function displayWorks() {
    const works = await getWorks();
    const galleryContainer = document.querySelector(".gallery");

    if (!galleryContainer) return;

    galleryContainer.innerHTML = "";

    if (works) {
        works.forEach(work => {
            const figure = document.createElement("figure");

            const img = document.createElement("img");
            img.src = work.imageUrl;
            img.alt = work.title;
            if (work.categoryId) {
                figure.dataset.categoryId = work.categoryId;
            }

            const figcaption = document.createElement("figcaption");
            figcaption.textContent = work.title;

            figure.appendChild(img);
            figure.appendChild(figcaption);
            galleryContainer.appendChild(figure);
        });
    }
}

displayWorks();

// Filtres
const filtresContainer = document.querySelector(".filtres");

if (filtresContainer) {
    filtresContainer.addEventListener("click", (e) => {
        if (e.target.tagName === "BUTTON") {
            const buttons = filtresContainer.querySelectorAll("button");
            buttons.forEach(btn => btn.classList.remove("active"));
            e.target.classList.add("active");

            const categoryId = e.target.dataset.categoryId;
            const figures = document.querySelectorAll(".gallery figure");

            figures.forEach(figure => {
                if (categoryId === "0" || figure.dataset.categoryId === categoryId) {
                    figure.style.display = "block";
                } else {
                    figure.style.display = "none";
                }
            });
        }
    });
}

// Mode edition
function checkAuthentication() {
    const token = localStorage.getItem("token");
    if (!token) return;

    const loginLink = document.querySelector("nav ul li a[href='login.html']");
    if (loginLink) {
        loginLink.textContent = "logout";
        loginLink.href = "#";
        loginLink.addEventListener("click", () => {
            localStorage.removeItem("token");
            window.location.reload();
        });
    }

    const filtresContainer = document.querySelector(".filtres");
    if (filtresContainer) {
        filtresContainer.style.display = "none";
    }

    const body = document.querySelector("body");
    const banner = document.createElement("div");
    banner.classList.add("edit-banner");
    banner.innerHTML = `<i class="fa-regular fa-pen-to-square"></i> <p>Mode édition</p>`;
    body.insertAdjacentElement("afterbegin", banner);

    const portfolioTitle = document.querySelector("#portfolio h2");
    if (portfolioTitle) {
        const titleWrapper = document.createElement("div");
        titleWrapper.classList.add("portfolio-title-wrapper");

        const modifyBtn = document.createElement("a");
        modifyBtn.href = "#modal1";
        modifyBtn.classList.add("modify-btn");
        modifyBtn.innerHTML = `<i class="fa-regular fa-pen-to-square"></i> modifier`;
        modifyBtn.addEventListener("click", openModal);

        portfolioTitle.parentNode.insertBefore(titleWrapper, portfolioTitle);
        titleWrapper.appendChild(portfolioTitle);
        titleWrapper.appendChild(modifyBtn);
    }
}

// ====== GESTION DE LA MODALE ======
let modal = null;

const openModal = function (e) {
    e.preventDefault();
    const target = document.querySelector(e.target.getAttribute("href") || e.target.closest("a").getAttribute("href"));
    if (!target) return;

    modal = target;
    modal.style.display = "flex";
    modal.removeAttribute("aria-hidden");
    modal.setAttribute("aria-modal", "true");

    // Gestion du bouton retour du navigateur
    window.history.pushState({ modal: "gallery" }, "", "#modal1");

    renderGalleryView(false);

    modal.addEventListener("click", closeModal);
    modal.querySelector(".js-modal-stop").addEventListener("click", stopPropagation);
};

const closeModal = function (e, fromPopstate = false) {
    if (modal === null) return;
    if (e) e.preventDefault();

    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
    modal.removeAttribute("aria-modal");

    modal.removeEventListener("click", closeModal);
    const stopElement = modal.querySelector(".js-modal-stop");
    if (stopElement) {
        stopElement.removeEventListener("click", stopPropagation);
    }

    if (!fromPopstate) {
        window.history.pushState(null, "", window.location.pathname);
    }

    modal = null;
};

// Fermeture et navigation de la modale via le bouton retour du navigateur
window.addEventListener("popstate", function (e) {
    if (modal) {
        if (e.state && e.state.modal === "gallery") {
            renderGalleryView(false);
        } else if (!e.state || !e.state.modal) {
            closeModal(null, true);
        }
    } else {
        if (e.state && e.state.modal) {
            window.history.replaceState(null, "", window.location.pathname);
        }
    }
});

const stopPropagation = function (e) {
    e.stopPropagation();
};

window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.key === "Esc") {
        closeModal(e);
    }
});

function renderGalleryView(pushState = false) {
    if (pushState) {
        window.history.pushState({ modal: "gallery" }, "", "#modal1");
    }
    const modalWrapper = document.querySelector(".modal-wrapper");
    modalWrapper.innerHTML = `
        <button class="js-modal-close"><i class="fa-solid fa-xmark"></i></button>
        <h3 id="modal-title">Galerie photo</h3>
        <div class="modal-gallery"></div>
        <hr>
        <button class="add-photo-btn">Ajouter une photo</button>
    `;
    modalWrapper.querySelector(".js-modal-close").addEventListener("click", closeModal);
    modalWrapper.querySelector(".add-photo-btn").addEventListener("click", (e) => {
        e.preventDefault();
        renderAddPhotoView(true);
    });
    renderModalGallery();
}

async function renderModalGallery() {
    const works = await getWorks();
    const modalGallery = document.querySelector(".modal-gallery");
    if (!modalGallery) return;
    modalGallery.innerHTML = "";

    works.forEach(work => {
        const figure = document.createElement("figure");
        figure.classList.add("modal-gallery-item");

        const img = document.createElement("img");
        img.src = work.imageUrl;
        img.alt = work.title;

        const trashBtn = document.createElement("button");
        trashBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
        trashBtn.classList.add("trash-btn");

        trashBtn.addEventListener("click", async (e) => {
            e.preventDefault();
            await deleteWork(work.id);
            displayWorks();
            renderModalGallery();
        });

        figure.appendChild(img);
        figure.appendChild(trashBtn);
        modalGallery.appendChild(figure);
    });
}

function renderAddPhotoView(pushState = false) {
    if (pushState) {
        window.history.pushState({ modal: "addPhoto" }, "", "#modal-add");
    }
    const modalWrapper = document.querySelector(".modal-wrapper");
    modalWrapper.innerHTML = `
        <button class="js-modal-back"><i class="fa-solid fa-arrow-left"></i></button>
        <button class="js-modal-close"><i class="fa-solid fa-xmark"></i></button>
        <h3 id="modal-title">Ajout photo</h3>
        <form class="add-photo-form">
            <div class="photo-upload-container">
                <i class="fa-regular fa-image"></i>
                <label for="image-upload" class="upload-btn">+ Ajouter photo</label>
                <input type="file" id="image-upload" name="image" accept="image/png, image/jpeg" required>
                <p>jpg, png : 4mo max</p>
            </div>
            
            <label for="title">Titre</label>
            <input type="text" id="title" name="title" required>
            
            <label for="category">Catégorie</label>
            <select id="category" name="category" required>
                <option value=""></option>
            </select>
            
            <hr>
            
            <button type="submit" class="submit-photo-btn" disabled>Valider</button>
        </form>
    `;

    modalWrapper.querySelector(".js-modal-close").addEventListener("click", closeModal);
    modalWrapper.querySelector(".js-modal-back").addEventListener("click", (e) => {
        e.preventDefault();
        window.history.back();
    });

    const categorySelect = document.getElementById("category");
    getCategories().then(cats => {
        cats.forEach(c => {
            const option = document.createElement("option");
            option.value = c.id;
            option.textContent = c.name;
            categorySelect.appendChild(option);
        });
    });

    const form = document.querySelector(".add-photo-form");
    const imageUpload = document.getElementById("image-upload");
    const titleInput = document.getElementById("title");
    const submitBtn = document.querySelector(".submit-photo-btn");

    imageUpload.addEventListener("change", function () {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                const container = document.querySelector(".photo-upload-container");
                container.innerHTML = `<img src="${e.target.result}" class="preview-img">`;
                container.classList.add("has-image");
            }
            reader.readAsDataURL(file);
        }
        checkFormValidity();
    });

    titleInput.addEventListener("input", checkFormValidity);
    categorySelect.addEventListener("change", checkFormValidity);

    function checkFormValidity() {
        if (imageUpload.files.length > 0 && titleInput.value.trim() !== "" && categorySelect.value !== "") {
            submitBtn.disabled = false;
            submitBtn.classList.add("active");
        } else {
            submitBtn.disabled = true;
            submitBtn.classList.remove("active");
        }
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append("image", imageUpload.files[0]);
        formData.append("title", titleInput.value);
        formData.append("category", categorySelect.value);

        const token = localStorage.getItem("token");
        try {
            const res = await fetch("http://localhost:5678/api/works", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });
            if (res.ok) {
                displayWorks();
                window.history.back();
            }
        } catch (error) {
            console.error("Erreur lors de l'ajout", error);
        }
    });
}

async function deleteWork(id) {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
        await fetch(`http://localhost:5678/api/works/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
    } catch (e) {
        console.error(e);
    }
}

checkAuthentication();