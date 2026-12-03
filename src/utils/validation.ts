import User from "@/models/userModel";
import UserWallet from "@/models/walletModel";
import axios from "axios";
import bcrypt from "bcrypt";
import logger from "./logger";
import {
  userLoginSchema,
  userSignupSchema,
  userWalletSchema,
} from "./validationSchemas";

export const validateUserCreationInput = async (
  userData: any
): Promise<string[]> => {
  const errors: string[] = [];

  const { error } = userSignupSchema.validate(userData);
  if (error) {
    errors.push(...error.details.map((detail) => detail.message));
  }

  try {
    const existingUser = await User.findUserByEmail(userData.email);
    if (existingUser) {
      errors.push("User already exists with this email.");
      return errors;
    }
  } catch (error) {
    logger.error("Error validating email", error);
  }

  return errors;
};

export const validateUserLoginInput = (userData: any) => {
  const errors: string[] = [];

  const { error } = userLoginSchema.validate(userData);

  if (error) {
    errors.push(...error.details.map((detail) => detail.message));
    return errors;
  }

  return errors;
};

// Mergio: identities the fake karma check treats as blacklisted. The tests use
// the domain below (it is on the real Lendsqr Karma list too).
const FAKE_BLACKLIST = ["0zspgifzbo.ga"];

// Mergio: a local stand-in for the Lendsqr Karma API, so tests and local runs
// never call the internet. Same answer shape: true = blacklisted.
const fakeKarmaCheck = (identity: string): boolean => {
  const value = identity.trim().toLowerCase();
  return FAKE_BLACKLIST.some(
    (bad) => value === bad || value.endsWith("@" + bad)
  );
};

export const checkUserKarma = async (identity: string): Promise<boolean> => {
  // KARMA_CHECK=live calls the real Lendsqr API (needs LENDSQR_SECRET_KEY).
  // Anything else (the default) uses the local fake.
  if (process.env.KARMA_CHECK !== "live") {
    return fakeKarmaCheck(identity);
  }

  try {
    const response = await axios.get(
      `${process.env.LENDSQR_API_URL}/verification/karma/${encodeURIComponent(
        identity
      )}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.LENDSQR_SECRET_KEY}`,
        },
      }
    );

    const { data } = response;

    return !!data?.data?.karma_identity;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return false;
    }

    logger.error((error as Error).message || "Error checking user karma");
    throw new Error("Error checking user karma");
  }
};

export const validateWalletCredentials = async (
  walletData: any
): Promise<string[]> => {
  const errors: string[] = [];

  const { error } = userWalletSchema.validate(walletData);

  if (error) {
    errors.push(...error.details.map((detail) => detail.message));
    return errors;
  }

  try {
    const walletExists = await UserWallet.findUserWalletById(
      walletData.wallet_id
    );
    if (!walletExists) {
      errors.push("Invalid wallet ID");
      return errors;
    }

    const passwordMatch = await bcrypt.compare(
      walletData.wallet_pin,
      walletExists.wallet_pin
    );

    if (!passwordMatch) {
      errors.push("Incorrect wallet PIN");
      return errors;
    }
  } catch (error) {
    logger.error((error as Error).message || "Error validating wallet ID");
    throw new Error("Error validating wallet ID: " + (error as Error).message);
  }

  return errors;
};
