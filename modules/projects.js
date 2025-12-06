require("dotenv").config();
require("pg");
const Sequelize = require("sequelize");

const sequelize = new Sequelize(
  process.env.PGDATABASE,
  process.env.PGUSER,
  process.env.PGPASSWORD,
  {
    host: process.env.PGHOST,
    dialect: "postgres",
    dialectModule: require("pg"),
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  }
);

const Sector = sequelize.define(
  "Sector",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    sector_name: {
      type: Sequelize.STRING
    }
  },
  {
    createdAt: false,
    updatedAt: false
  }
);

const Project = sequelize.define(
  "Project",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: Sequelize.STRING
    },
    feature_img_url: {
      type: Sequelize.STRING
    },
    summary_short: {
      type: Sequelize.TEXT
    },
    intro_short: {
      type: Sequelize.TEXT
    },
    impact: {
      type: Sequelize.TEXT
    },
    original_source_url: {
      type: Sequelize.STRING
    },
    sector_id: {
      type: Sequelize.INTEGER
    }
  },
  {
    createdAt: false,
    updatedAt: false
  }
);

Project.belongsTo(Sector, { foreignKey: "sector_id" });

function initialize() {
  return sequelize.sync();
}

function getAllProjects() {
  return Project.findAll({ include: [Sector] });
}

function getProjectById(id) {
  return Project.findAll({
    include: [Sector],
    where: { id }
  }).then(data => {
    if (data.length > 0) {
      return data[0];
    } else {
      return Promise.reject("Unable to find requested project");
    }
  });
}

function getProjectsBySector(sector) {
  return Project.findAll({
    include: [Sector],
    where: {
      "$Sector.sector_name$": {
        [Sequelize.Op.iLike]: `%${sector}%`
      }
    }
  }).then(data => {
    if (data.length > 0) {
      return data;
    } else {
      return Promise.reject("Unable to find requested projects");
    }
  });
}

function getAllSectors() {
  return Sector.findAll();
}

function addProject(projectData) {
  const data = { ...projectData };
  data.sector_id = parseInt(data.sector_id);

  return Project.create(data).catch(err => {
    if (err.errors && err.errors.length > 0) {
      return Promise.reject(err.errors[0].message);
    }
    return Promise.reject(err.message || "Error creating project");
  });
}

function editProject(id, projectData) {
  const data = { ...projectData };
  data.sector_id = parseInt(data.sector_id);

  return Project.update(data, { where: { id } }).catch(err => {
    if (err.errors && err.errors.length > 0) {
      return Promise.reject(err.errors[0].message);
    }
    return Promise.reject(err.message || "Error updating project");
  });
}

function deleteProject(id) {
  return Project.destroy({ where: { id } }).catch(err => {
    if (err.errors && err.errors.length > 0) {
      return Promise.reject(err.errors[0].message);
    }
    return Promise.reject(err.message || "Error deleting project");
  });
}

async function bulkInsert() {
  const sectorData = require("../data/sectorData.json");
  const projectData = require("../data/projectData.json");

  await Sector.bulkCreate(sectorData);
  await Project.bulkCreate(projectData);

  console.log("Bulk insert done.");
}

module.exports = {
  initialize,
  getAllProjects,
  getProjectsBySector,
  getProjectById,
  getAllSectors,
  addProject,
  editProject,
  deleteProject,
  bulkInsert
};


// bulkInsert();

