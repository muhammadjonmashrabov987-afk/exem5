const USERS_API = "https://n105.softwareengineer.uz/api/v1/users/all";
const USER_FILES_API = "https://n105.softwareengineer.uz/api/v1/users/files/";
const FILE_VIEW_API = "https://n105.softwareengineer.uz/api/v1/files/";

const usersList = document.querySelector(".navbar-list");
const iframesList = document.querySelector("#list1");
const searchForm = document.querySelector(".search-box");
const searchInput = document.querySelector("#inputSearch");
const datalist = document.querySelector("#datalist");
const homeButton = document.querySelector("#homeButton");
const profileLink = document.querySelector("#list");

let allUsers = [];
let allVideos = [];

function checkAuth() {
    const token = localStorage.getItem("accessToken");
    profileLink.href = token ? "./admin.html" : "./register.html";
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

function getUserName(user) {
    return user?.name || user?.fullname || user?.username || "No name";
}

function getUserAvatar(user) {
    if (!user?.photo) {
        return "https://cdn-icons-png.flaticon.com/512/146/146031.png";
    }

    if (user.photo.startsWith("http://") || user.photo.startsWith("https://")) {
        return user.photo;
    }

    return FILE_VIEW_API + user.photo;
}

function getFileName(file) {
    return (
        file?.filename ||
        file?.name ||
        file?.fileName ||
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
        url.includes(".mp4") ||
        url.includes(".webm") ||
        url.includes(".ogg") ||
        url.includes(".mov") ||
        url.includes(".mkv") ||
        url.includes(".avi")
    );
}

function getVideoTitle(file) {
    return (
        file?.title ||
        file?.originalname ||
        file?.name ||
        file?.filename ||
        file?.fileName ||
        "Nomsiz video"
    );
}

function getVideoSize(file) {
    if (file?.size) {
        const mb = (Number(file.size) / (1024 * 1024)).toFixed(2);
        return `${mb} MB`;
    }
    return "Unknown size";
}

function getVideoDate(file) {
    return file?.createdAt || file?.updatedAt || file?.date || "";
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

function clearActiveUsers() {
    document
        .querySelectorAll(".navbar-list .channel")
        .forEach((el) => el.classList.remove("active"));
}

function renderUsers(users) {
    const oldUsers = usersList.querySelectorAll("li.channel[data-user='true']");
    oldUsers.forEach((item) => item.remove());

    users.forEach((user) => {
        const li = document.createElement("li");
        li.className = "channel";
        li.setAttribute("data-user", "true");

        li.innerHTML = `
            <a href="#">
                <img src="${getUserAvatar(user)}" alt="channel-icon" width="30" height="30">
                <span>${getUserName(user)}</span>
            </a>
        `;

        li.addEventListener("click", async (e) => {
            e.preventDefault();
            clearActiveUsers();
            li.classList.add("active");
            await loadUserVideos(user);
        });

        usersList.appendChild(li);
    });
}

function renderVideos(videos) {
    iframesList.innerHTML = "";

    if (!videos.length) {
        iframesList.innerHTML = `
            <li style="padding:20px; font-size:18px;">Hozircha video yuklanmagan</li>
        `;
        return;
    }

    videos.forEach((video) => {
        const li = document.createElement("li");
        li.className = "iframe";

        li.innerHTML = `
            <video src="${video.fileUrl}" controls></video>
            <div class="iframe-footer">
                <img src="${video.userAvatar}" alt="channel-icon">
                <div class="iframe-footer-text">
                    <h2 class="channel-name">${video.userName}</h2>
                    <h3 class="iframe-title">${video.title}</h3>
                    <time class="uploaded-time">${formatDate(video.date)}</time>
                    <a class="download" href="${video.fileUrl}" download>
                        <span>${video.size}</span>
                        <img src="./img/download.png" alt="download">
                    </a>
                </div>
            </div>
        `;

        iframesList.appendChild(li);
    });
}

function renderSearchOptions(videos) {
    datalist.innerHTML = "";

    videos.forEach((video) => {
        const option = document.createElement("option");
        option.value = video.title;
        datalist.appendChild(option);
    });
}

async function getUsers() {
    try {
        const res = await axios.get(USERS_API);
        allUsers = extractArrayFromObject(res.data);
        renderUsers(allUsers);
        await loadAllVideos();
    } catch (error) {
        console.error("Users olishda xatolik:", error);
        iframesList.innerHTML = `
            <li style="padding:20px; font-size:18px; color:red;">
                Userlarni olib bo'lmadi
            </li>
        `;
    }
}

async function getFilesByUserId(userId) {
    try {
        const res = await axios.get(USER_FILES_API + userId);
        return extractArrayFromObject(res.data);
    } catch (error) {
        console.error(`User ${userId} filelarida xatolik:`, error);
        return [];
    }
}

async function loadUserVideos(user) {
    iframesList.innerHTML = `<li style="padding:20px; font-size:18px;">Yuklanmoqda...</li>`;

    const files = await getFilesByUserId(user.id);

    const videos = files
        .filter(looksLikeVideo)
        .map((file) => ({
            id: file.id,
            title: getVideoTitle(file),
            fileUrl: getFileUrl(file),
            size: getVideoSize(file),
            date: getVideoDate(file),
            userName: getUserName(user),
            userAvatar: getUserAvatar(user),
        }));

    renderVideos(videos);
}

async function loadAllVideos() {
    iframesList.innerHTML = `<li style="padding:20px; font-size:18px;">Videolar yuklanmoqda...</li>`;

    const results = await Promise.all(
        allUsers.map(async (user) => {
            const files = await getFilesByUserId(user.id);

            return files
                .filter(looksLikeVideo)
                .map((file) => ({
                    id: file.id,
                    title: getVideoTitle(file),
                    fileUrl: getFileUrl(file),
                    size: getVideoSize(file),
                    date: getVideoDate(file),
                    userName: getUserName(user),
                    userAvatar: getUserAvatar(user),
                }));
        })
    );

    allVideos = results.flat();

    clearActiveUsers();
    homeButton.classList.add("active");

    renderVideos(allVideos);
    renderSearchOptions(allVideos);
}

function handleSearch(e) {
    e.preventDefault();

    const value = searchInput.value.trim().toLowerCase();

    if (!value) {
        renderVideos(allVideos);
        return;
    }

    const filteredVideos = allVideos.filter((video) =>
        video.title.toLowerCase().includes(value) ||
        video.userName.toLowerCase().includes(value)
    );

    renderVideos(filteredVideos);
}

function voice() {
    alert("Voice search hali ulanmagan");
}

window.voice = voice;

homeButton.addEventListener("click", async (e) => {
    e.preventDefault();
    await loadAllVideos();
});

searchForm.addEventListener("submit", handleSearch);

checkAuth();
getUsers();