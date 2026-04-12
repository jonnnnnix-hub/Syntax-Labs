import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { CsrfMiddleware } from "./csrf/csrf.middleware";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable graceful shutdown hooks
  app.enableShutdownHooks();

  // Security headers
  app.use(helmet());

  // Enable CORS
  app.enableCors({
    origin: process.env.CORS_ORIGINS?.split(",") || ["http://localhost:3000"],
    credentials: true,
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
  });

  // CSRF protection for cookie-based sessions
  const csrfMiddleware = new CsrfMiddleware();
  app.use(csrfMiddleware.use.bind(csrfMiddleware));

  // Enable global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger configuration — only in non-production
  if (process.env.NODE_ENV !== "production") {
    const swaggerPath = "api-docs";
    const config = new DocumentBuilder()
      .setTitle("FlowEdge AI API")
      .setDescription(
        "Mobile trading companion API with AI-powered options picks",
      )
      .setVersion("1.0")
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);

    app.use(`/${swaggerPath}`, (req: any, res: any, next: any) => {
      res.setHeader(
        "Cache-Control",
        "no-store, no-cache, must-revalidate, proxy-revalidate",
      );
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.setHeader("Surrogate-Control", "no-store");
      next();
    });

    SwaggerModule.setup(swaggerPath, app, document, {
      customSiteTitle: "FlowEdge AI API",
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
  }

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`\n FlowEdge AI API running on port ${port}`);
}
bootstrap();
