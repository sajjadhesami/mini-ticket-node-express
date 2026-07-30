const btnLoad = document.getElementById("btnLoad");
const btnHome = document.getElementById("btnHome");
const btnRegister = document.getElementById("btnRegister");
const btnLogin = document.getElementById("btnLogin");
const btnLogout = document.getElementById("btnLogout");
const btnAddTicket = document.getElementById("btnAddTicket");
const pTicketList = document.getElementById("pTicketList");

const params = new URLSearchParams(window.location.search);
const ticketID = params.get("id")
console.log(`ticket id ${ticketID}`)

async function loadTicket(userInfo) {
    pTicketList.innerHTML = "";


    const resTicketInfo = await fetch("/tickets/" + ticketID);
    let ticketInfo = await resTicketInfo.json();

    const pTicket = document.createElement("p");
    const lblTicketTitle = document.createElement("label");
    const chkTicketStatus = document.createElement("input");
    const lblTicketText = document.createElement("label");
    const btnDeleteTicket = document.createElement("Button");
    btnDeleteTicket.id = "btnDeleteTicket";
    btnDeleteTicket.className = "danger";
    btnDeleteTicket.textContent = "Delete";
    btnDeleteTicket.addEventListener("click", async (ev) => {
        if (userInfo.employee) {
            const delRes = await fetch(`/tickets/${ticketID}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({})
            });
            const delJson = delRes.json();
            console.log(delJson);
            window.location.href = "/tickets.html";
        }
    });

    lblTicketTitle.textContent = "Ticket: " + ticketInfo.Title;
    chkTicketStatus.textContent = "Status: " + ticketInfo.Status;
    chkTicketStatus.checked = ticketInfo.Status === "open" ? true : false;
    chkTicketStatus.type = "checkbox";
    chkTicketStatus.addEventListener("change", async (ev) => {
        console.log("changed!");
        const updateRes = await fetch(`/tickets/${ticketID}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                status: chkTicketStatus.checked ? "open" : "closed",
                title: ticketInfo.Title,
                description: ticketInfo.Description
            })
        });
        loadTicket(userInfo);
    });
    if (!userInfo.employee) {
        chkTicketStatus.disabled = true;
    }
    lblTicketText.textContent = "Text: " + ticketInfo.Description;
    pTicket.appendChild(lblTicketTitle);
    pTicket.appendChild(btnDeleteTicket);
    pTicket.appendChild(chkTicketStatus);
    pTicket.appendChild(document.createElement("br"));
    pTicket.appendChild(lblTicketText);
    pTicket.id = ticketInfo.ID;

    console.log(ticketInfo)


    const resTicketThread = await fetch("/thread/" + ticketID);
    const ticketThread = await resTicketThread.json();

    const pThreadList = document.createElement("p");
    if (ticketThread.length > 0) {
        ticketThread.forEach(thread => {
            const pThread = document.createElement("p");
            const lblThreadText = document.createElement("label");
            lblThreadText.textContent = thread.User_name + " : " + thread.Message;
            pThread.appendChild(lblThreadText);
            pThreadList.appendChild(pThread);
        });
    } else {
        pThreadList.textContent = "No threads yet.";
    }

    pTicketList.appendChild(pTicket);
    pTicketList.appendChild(document.createElement("br"));
    pTicketList.appendChild(pThreadList);

    const txtThread = document.createElement("input");
    const btnAddThread = document.createElement("input");
    btnAddThread.addEventListener("click", async (ev) => {
        const result = await fetch("/thread", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                ticketID: ticketID,
                message: txtThread.value
            })
        });
        loadTicket(userInfo)
    });

    console.log("status:" + ticketInfo.Status);
    if (ticketInfo.Status != "open") {
        btnAddThread.disabled = true;
        txtThread.disabled = true;
    }
    txtThread.type = "text";
    btnAddThread.type = "button";
    btnAddThread.value = "Add Thread";
    pTicketList.appendChild(txtThread);
    pTicketList.appendChild(btnAddThread);

    console.log(ticketThread)
}

async function loadTickets() {
    const res = await fetch("/tickets");
    const tickets = await res.json();
    tickets.forEach(ticket => {
        const pTicket = document.createElement("p");
        const lblTicketTitle = document.createElement("label");
        const chkTicketStatus = document.createElement("input");
        const lblTicketText = document.createElement("label");
        lblTicketTitle.textContent = "Ticket: " + ticket.Title;
        chkTicketStatus.textContent = "Status: " + ticket.Status;
        chkTicketStatus.checked = ticket.Status == "open" ? true : false;
        chkTicketStatus.type = "checkbox";
        lblTicketText.textContent = "Text: " + ticket.Description;
        pTicket.appendChild(lblTicketTitle);
        pTicket.appendChild(chkTicketStatus);
        pTicket.appendChild(document.createElement("br"));
        pTicket.appendChild(lblTicketText);
        pTicket.id = ticket.ID;
        pTicket.addEventListener("click", (ev) => {
            window.location.href = `/tickets.html?id=${ticket.ID}`
        })
        pTicketList.appendChild(pTicket);
    });


}


loadButtons(btnHome, btnLoad, btnRegister, btnLogin, btnLogout, btnAddTicket);
const userInfoPromise = checkLogin(btnLogin, btnLogout);
if (ticketID == null) {
    btnLoad.disabled = true;
    window.addEventListener("DOMContentLoaded", () => loadTickets());
}
else {
    btnLoad.disabled = false;
    window.addEventListener("DOMContentLoaded", async () => {
        const userInfo = await userInfoPromise;
        loadTicket(userInfo);
    });
}
