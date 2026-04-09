const loginForm = document.querySelector("#loginForm");
const usernameInput = document.querySelector("#usernameInput");
const passwordInput = document.querySelector("#passwordInput");
const errorMessage = document.querySelector("#errorMessage");
const showButton = document.querySelector("#showButton");

showButton.addEventListener("click", () => {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
    } else {
        passwordInput.type = "password";
    }
});

async function loginSubmit(e) {
    e.preventDefault();

    errorMessage.textContent = "";

    const user = {
        name: usernameInput.value.trim(),
        password: passwordInput.value.trim()
    };

    try {
        const res = await axios.post(
            "https://n105.softwareengineer.uz/api/v1/auth/login",
            user
        );

        if (res.status === 200 || res.status === 201) {
            localStorage.setItem("accessToken", res.data.accessToken);
            window.location.href = "index.html";
        }
    } catch (error) {
        console.error("Login xatolik:", error);

        if (error.response) {
            errorMessage.textContent =
                error.response.data?.message || "Login yoki parol xato";
        } else {
            errorMessage.textContent = "Serverga ulanib bo'lmadi!";
        }
    }
}

loginForm.addEventListener("submit", loginSubmit);