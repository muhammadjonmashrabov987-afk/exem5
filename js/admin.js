const MY_FILES_API = "https://n105.softwareengineer.uz/api/v1/files/my";
const UPLOAD_FILE_API = "https://n105.softwareengineer.uz/api/v1/files";
const DELETE_FILE_API = "https://n105.softwareengineer.uz/api/v1/files/";
const FILE_VIEW_API = "https://n105.softwareengineer.uz/api/v1/files/";

const token = localStorage.getItem("accessToken");

const logoutBtn = document.querySelector("#logoutBtn");
const videoForm = document.querySelector("#videoForm");
const videoInput = document.querySelector("#videoInput");
const uploadInput = document.querySelector("#uploadInput");
const videosList = document.querySelector("#videosList");
const fileNameText = document.querySelector(".file-name");

if (!token) {
    window.location.href = "login.html";
}

function getHeaders() {
    return {
        Authorization: `Bearer ${token}`
    };
}

function extractArrayFromObject(obj) {
    if (!obj) return [];
    if (Array.isArray(obj)) return obj;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.files)) return obj.files;
    if (Array.isArray(obj.items)) return obj.items;
    if (Array.isArray(obj.result)) return obj.result;

    if (obj.data && typeof obj.data === "object") {
        if (Array.isArray(obj.data.data)) return obj.data.data;
        if (Array.isArray(obj.data.files)) return obj.data.files;
        if (Array.isArray(obj.data.items)) return obj.data.items;
        if (Array.isArray(obj.data.result)) return obj.data.result;
    }

    return [];
}

function getFileName(file) {
    return (
        file?.filename ||
        file?.fileName ||
        file?.name ||
        file?.originalname ||
        file?.title ||
        ""
    );
}

function getFileUrl(file) {
    const raw =
        file?.file ||  
        file?.url ||
        file?.path ||
        file?.filename ||
        file?.name ||
        file?.fileName ||
        file?.originalname ||
        "";

    if (!raw) return "";

    return FILE_VIEW_API + raw;
}

function getFileType(file) {
    return (
        file?.mimetype ||
        file?.type ||
        file?.fileType ||
        file?.format ||
        ""
    ).toLowerCase();
}

function looksLikeVideo(file) {
    const type = getFileType(file);
    const name = getFileName(file).toLowerCase();
    const url = getFileUrl(file).toLowerCase();

    return (
        type.includes("video") ||
        name.endsWith(".mp4") ||
        name.endsWith(".webm") ||
        name.endsWith(".ogg") ||
        name.endsWith(".mov") ||
        name.endsWith(".mkv") ||
        name.endsWith(".avi") ||
        url.endsWith(".mp4") ||
        url.endsWith(".webm") ||
        url.endsWith(".ogg") ||
        url.endsWith(".mov") ||
        url.endsWith(".mkv") ||
        url.endsWith(".avi")
    );
}

function getVideoTitle(file) {
    return (
        file?.title ||
        file?.name ||
        file?.originalname ||
        file?.filename ||
        file?.fileName ||
        "Nomsiz video"
    );
}

function getVideoDate(file) {
    return file?.createdAt || file?.updatedAt || file?.date || "";
}

function getVideoSize(file) {
    if (file?.size) {
        const mb = (Number(file.size) / (1024 * 1024)).toFixed(2);
        return `${mb} MB`;
    }
    return "Unknown size";
}

function formatDate(dateValue) {
    if (!dateValue) return "Sana topilmadi";

    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return dateValue;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hour = String(date.getHours()).padStart(2, "0");
    const minute = String(date.getMinutes()).padStart(2, "0");

    return `${year}/${month}/${day} | ${hour}:${minute}`;
}

function renderVideos(files) {
    videosList.innerHTML = "";

    if (!files.length) {
        videosList.innerHTML = `
            <li style="padding:20px; font-size:18px;">
                Hozircha siz file yuklamagansiz
            </li>
        `;
        return;
    }

    files.forEach((file) => {
        const li = document.createElement("li");
        li.className = "video-item";
        li.style.listStyle = "none";
        li.style.marginBottom = "20px";

        const fileUrl = getFileUrl(file);
        const title = getVideoTitle(file);
        const isVideo = looksLikeVideo(file);

        li.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:8px;">
                ${
                    isVideo
                        ? `
                        <video controls preload="metadata" width="260" style="background:#000;">
                            <source src="${fileUrl}">
                            Brauzer videoni ocha olmadi
                        </video>
                        <a href="${fileUrl}" target="_blank" style="font-size:12px;">Videoni alohida ochish</a>
                        `
                        : `
                        <a href="${fileUrl}" target="_blank">${title}</a>
                        <p style="color:red;">Bu fayl video deb topilmadi</p>
                        `
                }
                <p class="content">${title}</p>
                <p style="margin: 0;">${formatDate(getVideoDate(file))}</p>
                <p style="margin: 0;">${getVideoSize(file)}</p>
                <img 
                    class="delete-icon" 
                    src="./img/delete.png" 
                    width="25" 
                    data-id="${file.id}"
                    style="cursor:pointer;"
                >
            </div>
        `;

        li.querySelector(".delete-icon").addEventListener("click", async () => {
            await deleteFile(file.id);
        });

        videosList.appendChild(li);
    });
}

async function getMyFiles() {
    try {
        const res = await axios.get(MY_FILES_API, {
            headers: getHeaders()
        });

        console.log("MY FILES RESPONSE:", res.data);

        const files = extractArrayFromObject(res.data);
        console.log("MY EXTRACTED FILES:", files);

        renderVideos(files);
    } catch (error) {
        console.error("My files olishda xatolik:", error);
        videosList.innerHTML = `
            <li style="padding:20px; font-size:18px; color:red;">
                Filelarni olib bo'lmadi
            </li>
        `;
    }
}

async function uploadVideo(e) {
    e.preventDefault();

    const title = videoInput.value.trim();
    const file = uploadInput.files[0];

    if (!file) {
        alert("Video tanlang");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    if (title) {
        formData.append("title", title);
        formData.append("name", title);
    }

    try {
        const res = await axios.post(UPLOAD_FILE_API, formData, {
            headers: {
                ...getHeaders(),
                "Content-Type": "multipart/form-data"
            }
        });

        console.log("UPLOAD RESPONSE:", res.data);

        alert("Video muvaffaqiyatli yuklandi");
        videoForm.reset();
        fileNameText.textContent = "click upload a video";

        setTimeout(async () => {
            await getMyFiles();
        }, 500);
    } catch (error) {
        console.error("Upload xatolik:", error);

        if (error.response) {
            console.log("UPLOAD ERROR RESPONSE:", error.response.data);
            alert(error.response.data?.message || "Uploadda xatolik");
        } else {
            alert("Serverga ulanib bo'lmadi");
        }
    }
}

async function deleteFile(fileId) {
    const isConfirmed = confirm("Rostdan ham o‘chirmoqchimisiz?");
    if (!isConfirmed) return;

    try {
        await axios.delete(DELETE_FILE_API + fileId, {
            headers: getHeaders()
        });

        await getMyFiles();
    } catch (error) {
        console.error("Delete xatolik:", error);

        if (error.response) {
            alert(error.response.data?.message || "O‘chirishda xatolik");
        } else {
            alert("Serverga ulanib bo'lmadi");
        }
    }
}

uploadInput.addEventListener("change", () => {
    if (uploadInput.files.length > 0) {
        fileNameText.textContent = uploadInput.files[0].name;
    } else {
        fileNameText.textContent = "click upload a video";
    }
});

videoForm.addEventListener("submit", uploadVideo);

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("accessToken");
    window.location.href = "login.html";
});

getMyFiles();