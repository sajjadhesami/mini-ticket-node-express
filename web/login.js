const btnLoad = document.getElementById("btnLoad");
const btnHome = document.getElementById("btnHome");
const btnRegister = document.getElementById("btnRegister");
const btnLogin = document.getElementById("btnLogin");
const btnLogout = document.getElementById("btnLogout");
const btnAddTicket = document.getElementById("btnAddTicket");
const btnEnter = document.getElementById("btnEnter");
const txtUsername = document.getElementById("txtUsername")
const txtPassword = document.getElementById("txtPassword")
const txtResult = document.getElementById("txtResult")
const chkEmployee = document.getElementById("chkEmployee")

checkLogin(btnLogin, btnLogout);
loadButtons(btnHome, btnLoad, btnRegister, btnLogin, btnLogout, btnAddTicket)
btnLogin.disabled = true;
btnEnter.addEventListener("click", async () => {
    const username = txtUsername.value
    const password = txtPassword.value
    const employee = chkEmployee.checked
    console.log("Enter clicked!")
    console.log(username)
    console.log(password)
    console.log(employee)
    const response = await fetch("/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: username,
            password: password,
            employee: employee
        })
    });
    const data = await response.json();
    if (response.status == 200) {
        console.log("Logged in!");
        txtResult.textContent = data.msg;
        console.log(data);
    } else {
        txtResult.textContent = data.msg;
    }
    checkLogin(btnLogin, btnLogout)
})