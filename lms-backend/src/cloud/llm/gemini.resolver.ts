import { Resolver, Mutation, Query, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { AuthenticatedUser } from '../../common/types';
import { AnalysisResponse } from './dto/analysis-response.dto';
import { TestConnectionResponse } from './dto/test-connection-response.dto';

@Resolver()
@CloudResolver()
export class GeminiResolver {
  constructor(private geminiService: GeminiService) {}

  /**
   * Test Gemini/Vertex AI connection
   */
  @Query(() => TestConnectionResponse, { name: 'testGeminiConnection' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin', 'admin')
  async testConnection(
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<TestConnectionResponse> {
    try {
      const result = await this.geminiService.testConnection();
      return {
        status: 'SUCCESS',
        message: result,
      };
    } catch (error) {
      return {
        status: 'FAILED',
        message: `Connection test failed: ${error.message}`,
      };
    }
  }

  /**
   * Analyze student submissions and generate academic summaries
   */
  @Mutation(() => AnalysisResponse, {
    name: 'analyzeStudentSubmissions',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'superadmin')
  async analyzeStudentSubmissions(
    @Args('submissionData') submissionDataStr: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<AnalysisResponse> {
    try {
      // Parse JSON string to object
      const submissionData = JSON.parse(submissionDataStr);

      // Call Gemini service directly with the object
      const results =
        await this.geminiService.analyzeStudentSubmissions(submissionData);

      return {
        results,
        totalAnalyzed: results.length,
        message: `Successfully analyzed ${results.length} students`,
      };
    } catch (error) {
      throw new Error(`Analysis failed: ${error.message}`);
    }
  }

  /**
   * Generate custom content using Gemini
   */
  @Mutation(() => String, {
    name: 'generateGeminiContent',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'superadmin')
  async generateContent(
    @Args('prompt') prompt: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<string> {
    try {
      return await this.geminiService.generateContent(prompt);
    } catch (error) {
      throw new Error(`Content generation failed: ${error.message}`);
    }
  }
}
