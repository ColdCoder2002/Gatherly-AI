import passport from "passport";
import pkg from "passport-google-oauth20";
const { Strategy: GoogleStrategy } = pkg; 
import User from "../models/user.model.js";


passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.Google_CLIENT_SECRET,
            callbackURL:process.env.GOOGLE_CALLBACK_URL,
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await User.findOne({ email: profile.emails[0].value })
                
                if (user) {
                    return done(null,user)
                }
                user = await User.create({
                    name: profile.displayname || profile.emails[0].value.split("@")[0],
                    email: profile.emails[0].value,
                    avatar: profile.photos?.[0]?.value || "",
                    isVerified: true,
                    password:Math.random().toString(36).slice(-8),
                })
                return done(null,user)
            } catch (error) {
                return done(error,null)
            }
        }
    )
)

export default passport