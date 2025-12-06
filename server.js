/********************************************************************************
* WEB322 – Assignment 03
*
* I declare that this assignment is my own work in accordance with Seneca's
* Academic Integrity Policy:
*
* https://www.senecacollege.ca/about/policies/academic-integrity-policy.html
*
* Name: ______________________ Student ID: ______________ Date: ______________
*
* Published URL: ___________________________________________________________
*
********************************************************************************/
const express = require("express");
const path = require("path");
const clientSessions = require("client-sessions");
require("dotenv").config();

const projectService = require("./modules/projects");

const {
  initialize,
  getAllProjects,
  getProjectsBySector,
  getProjectById,
  addProject,
  editProject,
  deleteProject
} = require("./modules/projects");

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(
  clientSessions({
    cookieName: "session",
    secret: process.env.SESSIONSECRET,
    duration: 24 * 60 * 60 * 1000,
    activeDuration: 1000 * 60 * 5
  })
);

app.use((req, res, next) => {
  res.locals.session = req.session;
  next();
});

function ensureLogin(req, res, next) {
  if (!req.session.user) {
    res.redirect("/login");
  } else {
    next();
  }
}

app.get("/", (req, res) => {
  res.render("home");
});

app.get("/about", (req, res) => {
  res.render("about");
});

app.get("/solutions/projects", async (req, res) => {
  try {
    let projects;
    let sector = "";

    if (req.query.sector) {
      sector = req.query.sector;
      projects = await getProjectsBySector(sector);
    } else {
      projects = await getAllProjects();
    }

    res.render("projects", { projects, sector });
  } catch (err) {
    res.status(404).render("404", { message: "No projects found." });
  }
});

app.get("/solutions/projects/:id", async (req, res) => {
  try {
    const project = await getProjectById(parseInt(req.params.id));
    res.render("project", { project });
  } catch (err) {
    res.status(404).render("404", { message: "Project not found." });
  }
});

app.get("/solutions/addProject", ensureLogin, (req, res) => {
  res.render("addProject");
});

app.post("/solutions/addProject", ensureLogin, async (req, res) => {
  try {
    await addProject(req.body);
    res.redirect("/solutions/projects");
  } catch (err) {
    res.render("500", {
      message: `I'm sorry, but we have encountered the following error: ${err}`
    });
  }
});

app.get("/solutions/editProject/:id", ensureLogin, async (req, res) => {
  try {
    const project = await getProjectById(parseInt(req.params.id));
    res.render("editProject", { project });
  } catch (err) {
    res.status(404).render("404", { message: err });
  }
});

app.post("/solutions/editProject", ensureLogin, async (req, res) => {
  try {
    await editProject(parseInt(req.body.id), req.body);
    res.redirect("/solutions/projects");
  } catch (err) {
    res.render("500", {
      message: `I'm sorry, but we have encountered the following error: ${err}`
    });
  }
});

app.get("/solutions/deleteProject/:id", ensureLogin, async (req, res) => {
  try {
    await deleteProject(parseInt(req.params.id));
    res.redirect("/solutions/projects");
  } catch (err) {
    res.render("500", {
      message: `I'm sorry, but we have encountered the following error: ${err}`
    });
  }
});

app.get("/login", (req, res) => {
  res.render("login", { errorMessage: "", userName: "" });
});

app.post("/login", (req, res) => {
  const userName = req.body.userName;
  const password = req.body.password;

  if (
    userName === process.env.ADMINUSER &&
    password === process.env.ADMINPASSWORD
  ) {
    req.session.user = { userName: process.env.ADMINUSER };
    res.redirect("/solutions/projects");
  } else {
    res.render("login", {
      errorMessage: "Invalid User Name or Password",
      userName
    });
  }
});

app.get("/logout", (req, res) => {
  req.session.reset();
  res.redirect("/");
});

app.use((req, res) => {
  res.status(404).render("404", {
    message: "Sorry, the page you’re looking for does not exist."
  });
});

projectService.initialize()
  .then(() => {
      app.listen(process.env.PORT || 8080, () => {
          console.log("Server running");
      });
  })
  .catch(err => {
      console.log("Unable to start server:", err);
  });


// initialize()
//   .then(() => {
//         sequelize.sync({ force: true })
//         .then(() => {
//             console.log("Database synced");
//             app.listen(PORT, () => console.log(`Server running`));
//         })
//         .catch(err => console.error("Unable to sync:", err));

//     app.listen(PORT, () => {
//       console.log(`Server is running at http://localhost:${PORT}`);
//     });
//   })
//   .catch(err => {
//     console.log(`Unable to start server: ${err}`);
//   });
