const jwt = require("jsonwebtoken");
const User = require("../model/User");

// 1. Verificare Token (Login)
exports.protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        try {
            // Extragem tokenul
            token = req.headers.authorization.split(" ")[1];

            // Decodăm tokenul
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Găsim userul în baza de date
            // Selectăm tot userul mai puțin parola
            req.user = await User.findById(decoded.id).select("-password");

            if (!req.user) {
                return res.status(401).json({ message: "Utilizatorul nu a fost găsit." });
            }

            next();
        } catch (error) {
            console.error("Eroare Auth:", error.message);
            return res.status(401).json({ message: "Nu ești autorizat (Token invalid)" });
        }
    }

    if (!token) {
        return res.status(401).json({ message: "Nu ești autorizat (Lipsește tokenul)" });
    }
};

// 2. Verificare Rol (Doar Organizații)
exports.onlyOrganization = (req, res, next) => {
    // Verificăm dacă userul există și are rolul corect
    // Conform modelului tău: role poate fi "person" sau "organization"
    if (req.user && req.user.role === "organization") {
        next();
    } else {
        // Dacă e "person", primește eroare
        res.status(403).json({ message: "Acces interzis: Doar organizațiile pot crea cauze." });
    }
};

// 3. Verificare Rol (Doar Donatori)
exports.onlyPerson = (req, res, next) => {
    if (req.user && req.user.role === "person") {
        next();
    } else {
        res.status(403).json({ message: "Acces interzis: Doar donatorii pot accesa această resursă." });
    }
};
