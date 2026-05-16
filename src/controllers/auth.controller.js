import { AuthServices } from "../services/auth.service.js";
import { buildResponse } from "../utils/response.util.js";

export class AuthController {
  constructor() { }

  register = async (req, res) => {
    try {
      const {
        email,
        password,
        client_names,
        client_lastnames,
        client_identity_document,
        client_address,
        client_phone,
        client_mobile,
        afiliate_existing_user
      } = req.body;

      const userData = { email, password };
      const clientData = {
        client_names,
        client_lastnames,
        client_identity_document,
        client_address,
        client_phone,
        client_mobile
      };

      const response = await AuthServices.register(clientData, userData, afiliate_existing_user);
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      const response = buildResponse(500, "Internal server error", error.message);
      res.status(response.status).json(response);
    }
  };

  login = async (req, res) => {
    try {
      const { email, password } = req.body;
      const response = await AuthServices.login(email, password);
      res.status(response.status).json(response);
    } catch (error) {
      console.log(error);
      const response = buildResponse(500, "Internal server error", error.message);
      res.status(response.status).json(response);
    }
  };
}
