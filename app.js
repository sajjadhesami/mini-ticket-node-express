const express = require("express");
const database = require("./database");
const bcrypt = require("bcrypt");
const session = require("express-session")
const app = express();

app.use(session({
    secret: "mysecret",
    resave: false,
    saveUninitialized: false
}))
app.use(express.json())
app.use(express.static("web"))

function requireAuth(req, res, next) {
    if (!req.session.userID) {
        return res.status(401).json({
            msg: `Not authorized!`
        })
    }
    next()
}

function requireEmployee(req, res, next) {
    if (!req.session.userID) {
        return res.status(401).json({
            msg: `Not authorized!`
        })
    }
    if (!req.session.employee) {
        return res.status(403).json({
            msg: `Employees only!`
        })
    }
    next()
}


app.listen(3000, () => {
    console.log("Server started!");
})

app.get("/about", (req, res) => {
    res.send("This is a CRUD ticket management example project.");
})

app.get("/tickets", requireAuth, (req, res) => {
    database.returnTickets((err, tickets) => {
        if (err) {
            console.error(err.message);
            return res.status(500).json({ error: err.message });
        }
        res.status(200).json(tickets);
    });
});


app.get("/tickets/:id", requireAuth, (req, res) => {
    const id = Number(req.params.id);
    console.log(`request recieved for reading: ${id}`);
    database.returnTicketsWithID(id, (err, ticket) => {
        if (err) {
            console.error(err.message)
            return res.status(500).json({ msg: err.message })
        }
        if (!ticket) {
            return res.status(404).json({
                msg: "Not found!"
            })
        }
        return res.status(200).json(ticket);

    })
})

app.get("/thread/:id", requireAuth, (req, res) => {
    const id = Number(req.params.id);
    console.log(`request recieved for reading: ${id}`);
    database.returnTicketThreadWithTicketID(id, (err, tickets) => {
        if (err) {
            return res.status(500).json({ msg: err.message })
        }
        if (!tickets || tickets.length === 0) {
            return res.status(404).json({
                msg: "Not found!"
            });
        }
        res.status(200).json(tickets)
    });
})

app.post("/thread", requireAuth, (req, res) => {
    database.addThread(req.body.ticketID, req.session.userID, req.body.message, (err, msg) => {
        if (err) {
            console.error(err.message)
            return res.status(500).json({
                msg: err.message
            });
        }
        return res.status(200).json({ msg: msg });
    });
})

app.post("/logout", requireAuth, (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error(err.message)
            return res.status(500).json({
                msg: `Error while logging out!`
            })
        }
        return res.status(200).json({
            msg: `You are logged out successfully!`
        })

    })

})

app.post("/login", (req, res) => {
    console.log(`login attempted ${req.body.username}`)
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            error: "You must present a username and password."
        });
    }
    database.login(req.body.username, req.body.password, (err, user, passwordValid) => {
        if (err) {
            console.error(err.message)
            return res.status(500).json({
                msg: err.message
            })
        }
        if (!user) {
            console.log("Not found");
            return res.status(401).json({
                msg: "Username not found!"
            });
        }
        if (passwordValid) {
            req.session.userID = user.User_ID;
            if (user.Is_employee) {
                req.session.employee = true;
            }
            return res.status(200).json({
                msg: "Username and password match. Logged in successfully!"
            })
        }
        return res.status(401).json({
            msg: "Username and password do not match."
        });
    })
});

app.post("/register", async (req, res) => {
    if (!req.body.username || !req.body.password || !req.body.email) {
        //regex check the email and password should come in encrypted form
        return res.status(400).json({
            error: "You must present a username, email and password."
        });
    }
    const hashed_pass = await bcrypt.hash(req.body.password, 10)
    if (req.body.employee && !req.session.employee) {
        return res.status(401).json({
            msg: `Not authorized!`
        })
    }
    database.register(req.body.username, hashed_pass, req.body.email, req.body.employee, (err, msg) => {
        if (err) {
            console.error(err.message)
            return res.status(500).json({
                msg: err.message
            })
        }
        res.status(201).json({ msg: msg })
    })
})

app.post("/tickets", requireAuth, (req, res) => {
    if (!req.body.title || !req.body.description) {
        return res.status(400).json({
            error: "Title and status are required"
        });
    }
    database.insertTicket(req.body.title, req.body.status, req.body.description, req.session.userID, (err, msg) => {
        if (err) {
            console.error(err.message)
            return res.status(500).json({
                msg: err.message
            })
        }
        res.status(201).json({ msg: msg })
    })
})

app.patch("/tickets/:id", requireEmployee, (req, res) => {
    console.log(`Patch: ${req.params.id}`);

    database.UpdateATicket(req.body.status, req.body.title, req.body.description, req.params.id, (err, msg) => {
        if (err) {
            return res.status(500).json({
                msg: err.message
            });
        }
        return res.status(200).json({ msg: msg });
    })
})

app.delete("/tickets/:id", requireEmployee, (req, res) => {
    console.log(`Delete: ${req.params.id}`);
    database.deleteTicket(req.params.id, (err, msg) => {
        if (err) {
            console.error(err.message)
            return res.status(500).json({
                msg: err.message
            })
        }
        return res.status(200).json({ msg: msg });
    });
})
app.get("/me", (req, res) => {
    if (req.session.userID) {
        let employee = false;
        if (req.session.employee) {
            console.log("employee!")
            employee = true;
        }
        return res.status(200).json({
            logged_in: true,
            userID: req.session.userID,
            employee: employee
        });
    }
    return res.status(401).json({
        logged_in: false,
    });
});