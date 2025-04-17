"use server";

import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

export async function getUserCookieData() {
    
    try {
        // Retrieve the cookie for the user
        const cookie = cookies();
        const sessionToken = (await cookie).get("session")?.value;

        //if the user isn't logged in
        if (!sessionToken) {
            return null;
        }

        // Decode the JWT to get user info
        const decoded = jwt.verify(sessionToken, process.env.JWT_SECRET || "dev_secret") as {
            userID: string;
            userRole: string;
            username: string;
            email: string;
            isBanned: boolean;
            isModerator: boolean;
            avatarEmoji?: string | null;
            avatarColor?: string | null;
        };

        return decoded;

    } catch (error) {

        console.error("Error retrieving cookie:", error);
        return null;
    }
}
