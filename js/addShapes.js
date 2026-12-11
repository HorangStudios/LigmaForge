// HorangHill LigmaForge Multipurpose Engine - Node templates
var addElem = {}
var valueLabel = {
    "name": "Name",
    "uuid": "UUID",

    "x": "X",
    "y": "Y",
    "z": "Z",

    "rotx": "X Rotation",
    "roty": "Y Rotation",
    "rotz": "Z Rotation",

    "sizeX": "Length",
    "sizeY": "Height",
    "sizeZ": "Width",

    "color": "Color",
    "opacity": "Opacity",
    "tex": "Texture",

    "mass": "Mass",

    "intensity": "Intensity",
    "distance": "Distance",
}

//scene schematics node reference
var nodeTemplates = {
    "cube": {
        "name": "cube",
        "type": "cube",

        "x": 0,
        "y": 0,
        "z": 0,

        "rotx": 0,
        "roty": 0,
        "rotz": 0,

        "sizeX": 1,
        "sizeY": 1,
        "sizeZ": 1,

        "color": "#ff0000",
        "tex": false,
        "opacity": 1,

        "initScript": "",
        "updateScript": "",
        "clickScript": "",

        "mass": 0
    },
    "sphere": {
        "name": "sphere",
        "type": "spherev2",

        "x": 0,
        "y": 0,
        "z": 0,

        "rotx": 0,
        "roty": 0,
        "rotz": 0,

        "sizeX": 1,
        "sizeY": 1,
        "sizeZ": 1,

        "color": "#ff0000",
        "tex": false,
        "opacity": 1,

        "initScript": "",
        "updateScript": "",
        "clickScript": "",

        "mass": 0
    },
    "cylinder": {
        "name": "cylinder",
        "type": "cylinderv2",

        "x": 0,
        "y": 0,
        "z": 0,

        "rotx": 0,
        "roty": 0,
        "rotz": 0,

        "sizeX": 1,
        "sizeY": 1,
        "sizeZ": 1,

        "color": "#ff0000",
        "tex": false,
        "opacity": 1,

        "initScript": "",
        "updateScript": "",
        "clickScript": "",

        "mass": 0
    },
    "spawnnode": {
        "name": "Spawn Node",
        "type": "spawnnode",

        "x": 0,
        "y": 0,
        "z": 0,

        "rotx": 0,
        "roty": 0,
        "rotz": 0,

        "sizeX": 1,
        "sizeY": 1,
        "sizeZ": 1,

        "color": "#ff0000",
        "tex": false,
        "opacity": 1,
        "team": "none",

        "initScript": "",
        "updateScript": "",
        "clickScript": "",

        "mass": 0
    },
    "light": {
        "name": "light",
        "type": "light",

        "x": 0,
        "y": 0,
        "z": 0,

        "rotx": 0,
        "roty": 0,
        "rotz": 0,

        "intensity": 1,
        "distance": 10,
        "color": "#ff0000",
    },
    "gltf": {
        "name": "gltfModel",
        "type": "importedGLTFModel",

        "x": 0,
        "y": 0,
        "z": 0,

        "sizeX": 1,
        "sizeY": 1,
        "sizeZ": 1,

        "rotx": 0,
        "roty": 0,
        "rotz": 0,

        "initScript": "",
        "updateScript": "",
        "clickScript": "",

        "gltfData": "DataURLContent",
        "mass": 0
    }
}

// cube spawn code
addElem.cube = function (x, y, z, sizeX, sizeY, sizeZ, color) {
    let newCube = JSON.parse(JSON.stringify(nodeTemplates["cube"]));
    newCube["uuid"] = makeUniqueId(sceneSchematics);
    newCube["color"] = color;
    newCube["sizeX"] = sizeX;
    newCube["sizeY"] = sizeY;
    newCube["sizeZ"] = sizeZ;
    newCube["x"] = x;
    newCube["y"] = y;
    newCube["z"] = z;

    sceneSchematics.push(newCube);
    listSchematic();
    addObject();
}

// sphere spawn code
addElem.sphere = function (x, y, z, sizeX, sizeY, sizeZ, color) {
    let newSphere = JSON.parse(JSON.stringify(nodeTemplates["sphere"]));
    newSphere["uuid"] = makeUniqueId(sceneSchematics);
    newSphere["color"] = color;
    newSphere["sizeX"] = sizeX;
    newSphere["sizeY"] = sizeY;
    newSphere["sizeZ"] = sizeZ;
    newSphere["x"] = x;
    newSphere["y"] = y;
    newSphere["z"] = z;

    sceneSchematics.push(newSphere);
    listSchematic();
    addObject();
}

// cylinder spawn code
addElem.cylinder = function (x, y, z, sizeX, sizeY, sizeZ, color) {
    let newCylinder = JSON.parse(JSON.stringify(nodeTemplates["cylinder"]));
    newCylinder["uuid"] = makeUniqueId(sceneSchematics);
    newCylinder["color"] = color;
    newCylinder["sizeX"] = sizeX;
    newCylinder["sizeY"] = sizeY;
    newCylinder["sizeZ"] = sizeZ;
    newCylinder["x"] = x;
    newCylinder["y"] = y;
    newCylinder["z"] = z;

    sceneSchematics.push(newCylinder);
    listSchematic();
    addObject();
}

// spawn node spawn code
addElem.spawnnode = function (x, y, z, sizeX, sizeY, sizeZ, color) {
    let newSpawn = JSON.parse(JSON.stringify(nodeTemplates["spawnnode"]));
    newSpawn["uuid"] = makeUniqueId(sceneSchematics);
    newSpawn["color"] = color;
    newSpawn["sizeX"] = sizeX;
    newSpawn["sizeY"] = sizeY;
    newSpawn["sizeZ"] = sizeZ;
    newSpawn["x"] = x;
    newSpawn["y"] = y;
    newSpawn["z"] = z;

    sceneSchematics.push(newSpawn);
    listSchematic();
    addObject();
}

// light spawn code
addElem.light = function (x, y, z, intensity, distance, color) {
    let newLight = JSON.parse(JSON.stringify(nodeTemplates["light"]));
    newLight["uuid"] = makeUniqueId(sceneSchematics);
    newLight["intensity"] = intensity;
    newLight["distance"] = distance;
    newLight["color"] = color;
    newLight["x"] = x;
    newLight["y"] = y;
    newLight["z"] = z;

    sceneSchematics.push(newLight);
    listSchematic();
    addObject();
}

// import 3d model
addElem.importGLTFModel = function (x, y, z) {
    var input = document.createElement("input")
    var reader = new FileReader();
    input.type = 'file'
    input.accept = '.glb, .gltf'

    input.onchange = function () {
        const file = input.files[0];
        reader.readAsDataURL(file);
    }

    reader.onload = function (event) {
        const contents = event.target.result;
        let newGLTF = JSON.parse(JSON.stringify(nodeTemplates["gltf"]));
        newGLTF["uuid"] = makeUniqueId(sceneSchematics);
        newGLTF["name"] = input.files[0].name;
        newGLTF["gltfData"] = contents;

        sceneSchematics.push(newGLTF);
        listSchematic();
        addObject();
    };

    input.click()
}

// generate terrain
addElem.terrain = function (voxsize, tersize, color) {
    var noise = new THREE.ImprovedNoise();
    var voxelSize = voxsize;
    var terrainSize = tersize;
    var generated = 0;

    for (var x = 0; x < terrainSize; x++) {
        for (var y = 0; y < terrainSize; y++) {
            let newCube = JSON.parse(JSON.stringify(nodeTemplates["cube"]));
            newCube["uuid"] = makeUniqueId(sceneSchematics);
            newCube["color"] = color;
            newCube["sizeX"] = voxelSize;
            newCube["sizeY"] = voxelSize;
            newCube["sizeZ"] = voxelSize;
            newCube["x"] = (x * voxelSize) - (terrainSize / 2);
            newCube["y"] = (noise.noise(x / 10, y / 10, 0) * 10) - 10;
            newCube["z"] = (y * voxelSize) - (terrainSize / 2);
            sceneSchematics.push(newCube);
            generated += 1;
        }

        if (generated == (terrainSize * terrainSize)) { listSchematic(); addObject() };
    }
}

// static mesh definitions
var elemTypes = {
    "cube": {
        threeMesh: THREE.BoxGeometry,
        args: [1, 1, 1],
        name: "Cube",
        icon: "fa-solid fa-cube",
        spawnFunction: addElem.cube,
        spawnArgs: [0, 0, 0, 1, 1, 1, '#808080']
    },
    "spherev2": {
        threeMesh: THREE.SphereGeometry,
        args: [0.5, 16, 12],
        name: "Sphere",
        icon: "fa-solid fa-circle-half-stroke",
        spawnFunction: addElem.sphere,
        spawnArgs: [0, 0, 0, 1, 1, 1, '#808080']
    },
    "cylinderv2": {
        threeMesh: THREE.CylinderGeometry,
        args: [0.5, 0.5, 1, 32],
        name: "Cylinder",
        icon: "fa-solid fa-circle-half-stroke",
        spawnFunction: addElem.cylinder,
        spawnArgs: [0, 0, 0, 1, 1, 1, '#808080']
    },
    "spawnnode": {
        threeMesh: THREE.BoxGeometry,
        args: [1, 1, 1],
        name: "Spawn Node",
        icon: "fa-solid fa-flag",
        spawnFunction: addElem.spawnnode,
        spawnArgs: [0, 0, 0, 1.5, 0.25, 1.5, '#808080']
    }
}

function makeUniqueId(array) {
    let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let charactersLength = characters.length;
    let maxAttempts = 1000;
    let attempts = 0;
    let length = 4;
    let id;

    function generateId(len) {
        let result = '';
        for (let i = 0; i < len; i++) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));
        }
        return result;
    }

    function idExists(id) {
        return array.some(obj => obj["uuid"] === id);
    }


    while (true) {
        id = generateId(length);
        if (!idExists(id)) {
            return id;
        }
        attempts++;
        if (attempts >= maxAttempts) {
            length++;
            attempts = 0;
        }
    }
}

// spawn static mesh spawn buttons
Object.values(elemTypes).forEach(item => {
    const br = document.createElement("br");
    const elem = document.createElement("button");
    elem.title = "Add " + item.name;
    elem.onclick = function () {
        item.spawnFunction(...item.spawnArgs);
    }

    const icon = document.createElement("i");
    icon.className = item.icon;

    if (!document.getElementById("spawnIcon")) return;

    elem.append(icon);
    document.getElementById("spawnIcon").append(elem);
    document.getElementById("spawnIcon").append(br);
});

function mcpAddNode(object) {
    object["uuid"] = makeUniqueId(sceneSchematics);
    sceneSchematics.push(object);
    listSchematic();
    addObject();
}

function mcpUpdate(object) {
    const index = sceneSchematics.findIndex(item => item.uuid === object.uuid);
    if (index !== -1) {
        sceneSchematics[index] = object;
        listSchematic();
        addObject();
    }
}

function mcpDelete(uuid) {
    const index = sceneSchematics.findIndex(item => item.uuid === uuid);
    if (index !== -1) {
        sceneSchematics.splice(index, 1);
        listSchematic();
        addObject();
    }
}
