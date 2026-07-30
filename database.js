const sqlite3 = require("sqlite3").verbose();
const bcrypt = require('bcrypt');
const db = new sqlite3.Database("tickets.db", (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log("The database is opened successfully!");
    }
});

db.serialize(async () => {

    db.run(`
    CREATE TABLE IF NOT EXISTS "Tickets" (
        "ID"	INTEGER,
        "Status"	TEXT,
        "Title"	TEXT,
        "Description"	TEXT,
        "User_ID"	INTEGER,
        PRIMARY KEY("ID" AUTOINCREMENT),        
        FOREIGN KEY("User_ID") REFERENCES "Users"("User_ID")
    );
    `);
    db.run(`
    CREATE TABLE IF NOT EXISTS "TicketThread" (
        "ID"	INTEGER,
        "Ticket_ID"	INTEGER,
        "User_ID"	INTEGER,
        "Message"	TEXT,
        "Created_at"	TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY("ID" AUTOINCREMENT),
        FOREIGN KEY("Ticket_ID") REFERENCES "Tickets"("ID"),
        FOREIGN KEY("User_ID") REFERENCES "Users"("User_ID")
    );
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS Users (
            User_ID INTEGER PRIMARY KEY AUTOINCREMENT,
            User_name TEXT NOT NULL UNIQUE,
            User_password TEXT NOT NULL,
            User_email TEXT NOT NULL UNIQUE,
            Is_employee INTEGER NOT NULL DEFAULT 0
        );
    `);

    // Migration: add the Is_employee flag to Users tables created before the merge
    db.run(`ALTER TABLE Users ADD COLUMN Is_employee INTEGER NOT NULL DEFAULT 0;`, (err) => {
        if (err && !err.message.includes("duplicate column name")) {
            console.error(err.message);
        }
    });

    // Migration: drop the old EmployeeTicket table, replaced by TicketThread
    db.run(`DROP TABLE IF EXISTS EmployeeTicket;`, (err) => {
        if (err) {
            console.error(err.message);
        }
    });

    // Migration: move rows from the old Employee table into Users, then drop it
    db.get(`SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'Employee';`, (err, row) => {
        if (err) {
            return console.error(err.message);
        }
        if (row) {
            db.serialize(() => {
                db.run(`
                    INSERT OR IGNORE INTO Users (User_name, User_password, User_email, Is_employee)
                    SELECT Employee_Name, Password, Employee_Name || '@example.com', 1 FROM Employee;
                `, (err) => {
                    if (err) {
                        console.error(err.message);
                    } else {
                        console.log("Employees migrated into Users.");
                    }
                });
                db.run(`DROP TABLE Employee;`, (err) => {
                    if (err) {
                        console.error(err.message);
                    } else {
                        console.log("Old Employee table dropped.");
                    }
                });
            });
        }
    });

    db.run(`INSERT OR IGNORE INTO Users (User_name, User_password, User_email, Is_employee) VALUES (?, ?, ?, 1);`, ["Employee1", await bcrypt.hash("Password1", 10), "employee1@example.com"], function (err) {
        if (err) {
            console.error(err.message);
        } else if (this.changes > 0) {
            console.log("Employee1 added successfully.");
        } else {
            console.log("Employee1 already exists.");
        }
    });
})


function returnTickets(callback) {
    db.all("SELECT * FROM tickets", [], (err, rows) => {
        if (err) {
            return callback(err);
        }
        return callback(null, rows)
    })
}

function returnTicketsWithID(id, callback) {
    db.get("SELECT * FROM tickets WHERE ID = ?", [id], (err, row) => {
        if (err) {
            return callback(err);
        }
        return callback(null, row)
    });
}


function returnTicketThreadWithTicketID(ticketID, callback) {

    db.all("SELECT TicketThread.*, Users.User_name, Users.User_email FROM TicketThread INNER JOIN Users ON Users.User_ID=TicketThread.User_ID WHERE TicketThread.Ticket_ID=? ORDER BY Created_at ASC", [ticketID], (err, rows) => {
        if (err) {
            return callback(err);
        }
        return callback(null, rows)
    });
}
function login(username, password, callback) {
    db.get("SELECT * FROM Users where User_name = ?", [username], async (err, row) => {
        if (err) {
            return callback(err);
        }
        if (!row) {
            return callback(null, null);
        }
        if (await bcrypt.compare(password, row.User_password)) {
            return callback(null, row, true);
        }
        return callback(null, row, false);
    });
}
function register(username, hashed_pass, email, employee, callback) {
    db.run("INSERT INTO Users (User_name, User_password, User_email, Is_employee) VALUES (?, ?, ?, ?);", [username, hashed_pass, email, employee ? 1 : 0], (err) => {
        if (err) {
            return callback(err);
        }
        return callback(null, employee ? "The employee is successfully added!" : "The user is successfully added!");
    });
}

function insertTicket(title, status, description, userID, callback) {
    db.run("INSERT INTO Tickets (Title, Status, Description, User_ID) VALUES (?, ?,?,?);", [title, status, description, userID], (err) => {
        if (err) {
            return callback(err);
        }
        return callback(null, "The ticket is successfully added!");
    });
}

function UpdateATicket(status, title, description, id, callback) {
    db.run("UPDATE Tickets SET Status = ?, Title = ?, Description = ? WHERE ID = ?;", [status, title, description, id], (err) => {
        if (err) {
            return callback(err);
        }
        return callback(null, "The ticket is successfully updated!")
    });
}

function deleteTicket(id, callback) {
    db.run("DELETE FROM Tickets WHERE ID = ?;", [id], (err) => {
        if (err) {
            return callback(err);
        }
        return callback(null, "The ticket is successfully deleted!");
    })
}

function addThread(ticketID, userID, message, callback) {
    db.run(`INSERT INTO TicketThread (Ticket_ID, User_ID, Message) VALUES (?,?,?);`, [ticketID, userID, message], (err) => {
        if (err) {
            return callback(err);
        }
        return callback(null, "The thread is successfully added!")
    })
}

module.exports.db = db;
module.exports.returnTickets = returnTickets;
module.exports.returnTicketsWithID = returnTicketsWithID;
module.exports.login = login;
module.exports.register = register;
module.exports.insertTicket = insertTicket;
module.exports.UpdateATicket = UpdateATicket;
module.exports.deleteTicket = deleteTicket;
module.exports.returnTicketThreadWithTicketID = returnTicketThreadWithTicketID;
module.exports.addThread = addThread;