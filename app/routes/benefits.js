const {
    BenefitsDAO
} = require("../data/benefits-dao");
const {
    environmentalScripts
} = require("../../config/config");
const {
    UserDAO
} = require("../data/user-dao");

function BenefitsHandler(db) {
    "use strict";

    const benefitsDAO = new BenefitsDAO(db);
    const userDAO = new UserDAO(db);

    this.displayBenefits = (req, res, next) => {

        benefitsDAO.getAllNonAdminUsers((error, users) => {

            if (error) return next(error);

            return res.render("benefits", {
                users,
                user: {
                    isAdmin: true
                },
                environmentalScripts
            });
        });
    };

    this.updateBenefits = (req, res, next) => {
        const {
            userId,
            benefitStartDate
        } = req.body;

        // Authorization check: verify the requesting user is an admin
        if (!req.session.userId) {
            return res.redirect("/login");
        }

        userDAO.getUserById(req.session.userId, (error, user) => {
            if (error) return next(error);

            if (!user || !user.isAdmin) {
                return res.status(403).send("Access denied. Admin privileges required.");
            }

            benefitsDAO.updateBenefits(userId, benefitStartDate, (error) => {

                if (error) return next(error);

                benefitsDAO.getAllNonAdminUsers((error, users) => {
                    if (error) return next(error);

                    const data = {
                        users,
                        user: {
                            isAdmin: true
                        },
                        updateSuccess: true,
                        environmentalScripts
                    };

                    return res.render("benefits", data);
                });
            });
        });
    };
}

module.exports = BenefitsHandler;
