import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

export class AuthService {
  /**
   * Verifies Google ID token from mobile client
   */
  static async verifyGoogleToken(idToken: string) {
    try {
      // In development, if GOOGLE_CLIENT_ID is not yet configured, allow a safe fallback
      if (!env.GOOGLE_CLIENT_ID || env.GOOGLE_CLIENT_ID.startsWith('your_google')) {
        console.warn('⚠️ GOOGLE_CLIENT_ID not configured. Decoding JWT payload for development...');
        const decoded = jwt.decode(idToken) as any;
        if (decoded && decoded.email) {
          return {
            googleId: decoded.sub || 'dev_google_id_' + Date.now(),
            email: decoded.email,
            name: decoded.name || decoded.email.split('@')[0],
            avatar: decoded.picture || '',
          };
        }
      }

      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      if (!payload || !payload.email || !payload.sub) {
        throw ApiError.unauthorized('Invalid Google Token payload');
      }

      return {
        googleId: payload.sub,
        email: payload.email,
        name: payload.name || payload.email.split('@')[0],
        avatar: payload.picture,
      };
    } catch (error: any) {
      console.error('Google verification error:', error.message);
      throw ApiError.unauthorized(`Google token verification failed: ${error.message}`);
    }
  }

  /**
   * Issues Access and Refresh JWTs
   */
  static generateTokens(user: IUser) {
    const payload = { userId: user._id.toString(), email: user.email };
    const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
    const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
    return { accessToken, refreshToken };
  }

  /**
   * Main Google authentication workflow
   */
  static async authenticateWithGoogle(idToken: string) {
    const profile = await this.verifyGoogleToken(idToken);

    let user = await User.findOne({
      $or: [{ googleId: profile.googleId }, { email: profile.email }],
    });

    if (!user) {
      user = await User.create({
        googleId: profile.googleId,
        email: profile.email,
        name: profile.name,
        avatar: profile.avatar,
      });
    } else {
      user.googleId = profile.googleId;
      if (profile.name) user.name = profile.name;
      if (profile.avatar) user.avatar = profile.avatar;
      await user.save();
    }

    const tokens = this.generateTokens(user);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
      ...tokens,
    };
  }

  /**
   * Refresh expired access token using valid refresh token
   */
  static async refreshTokens(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as {
        userId: string;
        email: string;
      };

      const user = await User.findById(decoded.userId);
      if (!user || user.refreshToken !== refreshToken) {
        throw ApiError.unauthorized('Invalid refresh token');
      }

      const tokens = this.generateTokens(user);
      user.refreshToken = tokens.refreshToken;
      await user.save();

      return tokens;
    } catch (error) {
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }
  }
}
