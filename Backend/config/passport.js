import crypto from "crypto";
import passport from "passport";
import pkg from "passport-google-oauth20";
import User from "../models/user.model.js";

const { Strategy: GoogleStrategy } = pkg;

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL } = process.env;

export const isGoogleEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET && GOOGLE_CALLBACK_URL);

const randomPassword = () => crypto.randomBytes(24).toString("base64url");

// The strategy constructor throws without credentials, so Google login is
// registered only when it is configured.
if (isGoogleEnabled) {
    passport.use(
        new GoogleStrategy(
            {
                clientID: GOOGLE_CLIENT_ID,
                clientSecret: GOOGLE_CLIENT_SECRET,
                callbackURL: GOOGLE_CALLBACK_URL,
            },
            async (accessToken, refreshToken, profile, done) => {
                try {
                    const email = profile.emails[0].value.toLowerCase()
                    const user = await User.findOne({ email })

                    if (user) {
                        // Google proves ownership of the address. If the existing account was
                        // never verified, someone else may have created it, so its password
                        // is replaced before the real owner is let in.
                        if (!user.isVerified) {
                            user.isVerified = true
                            user.password = randomPassword()
                            user.verificationToken = undefined
                            user.verificationTokenExpiry = undefined
                            await user.save()
                        }
                        return done(null, user)
                    }

                    const created = await User.create({
                        name: (profile.displayName || email.split("@")[0]).slice(0, 50),
                        email,
                        avatar: profile.photos?.[0]?.value || "",
                        isVerified: true,
                        password: randomPassword(),
                    })
                    return done(null, created)
                } catch (error) {
                    return done(error, null)
                }
            }
        )
    )
}

export default passport
