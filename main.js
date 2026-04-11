"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors({
        origin: '*',
        credentials: true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    const swaggerPath = 'api-docs';
    const config = new swagger_1.DocumentBuilder()
        .setTitle('FlowEdge AI API')
        .setDescription('Mobile trading companion API with AI-powered options picks')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    app.use(`/${swaggerPath}`, (req, res, next) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.setHeader('Surrogate-Control', 'no-store');
        next();
    });
    swagger_1.SwaggerModule.setup(swaggerPath, app, document, {
        customSiteTitle: 'FlowEdge AI API',
        customCss: `
      .swagger-ui .topbar { display: none; }
      .swagger-ui .info .title { color: #1f2937; font-size: 2rem; font-weight: 700; }
      .swagger-ui .info .description { color: #4b5563; font-size: 1rem; }
      .swagger-ui { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; }
      .swagger-ui .scheme-container { background: #f9fafb; border: 1px solid #e5e7eb; padding: 1rem; border-radius: 0.5rem; }
      .swagger-ui .opblock { border: 1px solid #e5e7eb; border-radius: 0.5rem; margin-bottom: 1rem; }
      .swagger-ui .opblock-tag { font-size: 1.25rem; font-weight: 600; color: #1f2937; }
      .swagger-ui .opblock-summary-method { border-radius: 0.375rem; font-weight: 600; }
      .swagger-ui .btn { border-radius: 0.375rem; font-weight: 500; }
    `,
    });
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    console.log(`\n🚀 FlowEdge AI API running on port ${port}`);
    console.log(`📚 API Documentation: http://localhost:${port}/${swaggerPath}\n`);
}
bootstrap();
//# sourceMappingURL=main.js.map