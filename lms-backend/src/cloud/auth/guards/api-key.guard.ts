import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

/**
 * API Key Guard for server-to-server authentication
 * Used for local servers to authenticate with cloud server
 */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = GqlExecutionContext.create(context);
    const request = ctx.getContext().req;

    const apiKey =
      request.headers['x-api-key'] ||
      request.headers['authorization']?.replace('Bearer ', '');

    if (!apiKey) {
      throw new UnauthorizedException('API key required');
    }

    // Validate API key - check against your API keys table
    const isValid = await this.validateApiKey(apiKey);
    if (!isValid) {
      throw new UnauthorizedException('Invalid API key');
    }

    // Add school context to request for authorization
    const keyInfo = await this.getApiKeyInfo(apiKey);
    request.user = {
      id: 'api-key-user',
      role: 'admin', // API keys have admin permissions
      school_id: keyInfo.school_id,
      universal_id: 'api-key',
    };

    return true;
  }

  private async validateApiKey(apiKey: string): Promise<boolean> {
    // Check if API key exists and is active
    // You could store these in database or environment
    const validApiKeys = process.env.VALID_API_KEYS?.split(',') || [];
    return validApiKeys.includes(apiKey);
  }

  private async getApiKeyInfo(apiKey: string) {
    // Get school info for the API key
    // For now, extract from environment mapping
    const keyMappings = JSON.parse(process.env.API_KEY_MAPPINGS || '{}');
    return keyMappings[apiKey] || { school_id: null };
  }
}
