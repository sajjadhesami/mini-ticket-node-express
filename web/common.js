async function checkLogin(btnLogin, btnLogout) {
    console.log("checking log in!")
    const response = await fetch("/me");
    const user = await response.json();
    console.log(user)
    if (user.logged_in) {
        btnLogin.disabled = true;
        btnLogout.disabled = false;
    }
    else {
        btnLogin.disabled = false;
        btnLogout.disabled = true;
    }
    return user;
}

function loadButtons(btnHome, btnLoad, btnRegister, btnLogin, btnLogout, btnAddTicket) {
    btnHome.addEventListener("click", () => {
        window.location.href = "/index.html";
    })
    btnLoad.addEventListener("click", async () => {
        window.location.href = "/tickets.html";
    });

    btnRegister.addEventListener("click", () => {
        window.location.href = "/register.html";
    });

    btnLogin.addEventListener("click", () => {
        window.location.href = "/login.html";
    });
    btnLogout.addEventListener("click", logOut);
    btnAddTicket.addEventListener("click", () => {
        window.location.href = "/new_ticket.html";
    });
}

async function logOut() {
    const result = await fetch("/logout", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({

        })
    })
    data = await result.json()
    console.log(data)
    checkLogin(btnLogin, btnLogout)
}
