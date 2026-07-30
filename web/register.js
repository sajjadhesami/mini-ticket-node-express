const btnLoad = document.getElementById("btnLoad");
const btnHome = document.getElementById("btnHome");
const btnRegister = document.getElementById("btnRegister");
const btnLogin = document.getElementById("btnLogin");
const btnLogout = document.getElementById("btnLogout");
const btnAddTicket = document.getElementById("btnAddTicket");
const btnEnter = document.getElementById("btnEnter");
const txtUsername = document.getElementById("txtUsername")
const txtPassword = document.getElementById("txtPassword")
const txtRePassword = document.getElementById("txtRePassword")
const txtEmail = document.getElementById("txtEmail")
const txtResult = document.getElementById("txtResult")
const chkEmployee = document.getElementById("chkEmployee")
loadButtons(btnHome, btnLoad, btnRegister, btnLogin, btnLogout, btnAddTicket)
checkLogin(btnLogin, btnLogout);
btnRegister.disabled = true;

btnEnter.addEventListener("click", async () => {
    const username = txtUsername.value
    const password = txtPassword.value
    const rePassword = txtRePassword.value
    const email = txtEmail.value
    const employee = chkEmployee.checked

    if (password !== rePassword) {
        console.error("The passwords do not match!");
        txtResult.textContent = "The passwords do not match!";
        return;
    }

    console.log("Enter clicked!")
    console.log(rePassword)
    console.log(email)
    console.log(employee)

    const response = await fetch("/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            employee: employee,
            username: username,
            password: password,
            email: email
        })
    });
    const data = await response.json();
    if (response.status == 201) {
        console.log("The user is registered successfully!");
        txtResult.textContent = data.msg;
        console.log(data);
    } else {
        txtResult.textContent = data.msg;
    }
    checkLogin(btnLogin, btnLogout)
})