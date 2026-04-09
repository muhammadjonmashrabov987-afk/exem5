const registerForm = document.querySelector("#registerForm");
const usernameInput = document.querySelector("#usernameInput");
const passwordInput = document.querySelector("#passwordInput");
const uploadInput = document.querySelector("#uploadInput");
const errorMessage = document.querySelector("#errorMessage");
const showButton = document.querySelector("#showButton");
const fileName = document.querySelector("#fileName");

const API_URL = "https://n105.softwareengineer.uz/api/v1/auth/register";

showButton.addEventListener("click", () => {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
    } else {
        passwordInput.type = "password";
    }
});

uploadInput.addEventListener("change", () => {
    if (uploadInput.files.length > 0) {
        fileName.textContent = uploadInput.files[0].name;
    } else {
        fileName.textContent = "click upload a avatar picture";
    }
});

async function registerSubmit(e) {
    e.preventDefault();

    errorMessage.textContent = "";

    const formData = new FormData();
    formData.append("name", usernameInput.value.trim());
    formData.append("password", passwordInput.value.trim());

    if (uploadInput.files[0]) {
        formData.append("file", uploadInput.files[0]);
    }

    try {
        const res = await axios.post(API_URL, formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        });

        if (res.status === 200 || res.status === 201) {
            alert("Ro'yxatdan o'tish muvaffaqiyatli!");
            window.location.href = "login.html";
        }
    } catch (error) {
        console.error("Register xatolik:", error);

        if (error.response) {
            console.log("Server javobi:", error.response.data);

            errorMessage.textContent =
                error.response.data?.message ||
                "Ro'yxatdan o'tishda xatolik yuz berdi";
        } else {
            errorMessage.textContent = "Serverga ulanib bo'lmadi!";
        }
    }
}

registerForm.addEventListener("submit", registerSubmit);