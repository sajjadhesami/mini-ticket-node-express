const btnLoad = document.getElementById("btnLoad");
const btnHome = document.getElementById("btnHome");
const btnRegister = document.getElementById("btnRegister");
const btnLogin = document.getElementById("btnLogin");
const btnLogout = document.getElementById("btnLogout");
const btnAddTicket = document.getElementById("btnAddTicket");
const btnEnter = document.getElementById("btnEnter");
const txtTicketTitle = document.getElementById("txtTicketTitle")
const txtDescription = document.getElementById("txtDescription")

loadButtons(btnHome, btnLoad, btnRegister, btnLogin, btnLogout, btnAddTicket)
checkLogin(btnLogin, btnLogout);
btnAddTicket.disabled = true;

btnEnter.addEventListener("click", async () => {
    const ticketTitle = txtTicketTitle.value
    const description = txtDescription.value

    console.log("Enter clicked!")
    console.log(ticketTitle)
    console.log(description)

    const response = await fetch("/tickets", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: ticketTitle,
            status: "open",
            description: description
        })
    });
    const data = await response.json();
    if (response.status == 201) {
        console.log("The ticket is added successfully!");
        txtResult.textContent = data.msg;
        txtTicketTitle.value = "";
        txtDescription.value = "";
        console.log(data);
    } else {
        txtResult.textContent = data.msg;
    }
})