const btnLoad = document.getElementById("btnLoad");
const btnRegister = document.getElementById("btnRegister");
const btnLogin = document.getElementById("btnLogin");
const btnLogout = document.getElementById("btnLogout");
const btnAddTicket = document.getElementById("btnAddTicket");

loadButtons(btnHome, btnLoad, btnRegister, btnLogin, btnLogout, btnAddTicket)
checkLogin(btnLogin, btnLogout);
btnHome.disabled = true;