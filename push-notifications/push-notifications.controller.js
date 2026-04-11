"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PushNotificationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const push_notifications_service_1 = require("./push-notifications.service");
const register_token_dto_1 = require("./dto/register-token.dto");
const unregister_token_dto_1 = require("./dto/unregister-token.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const get_user_decorator_1 = require("../auth/get-user.decorator");
let PushNotificationsController = class PushNotificationsController {
    pushNotificationsService;
    constructor(pushNotificationsService) {
        this.pushNotificationsService = pushNotificationsService;
    }
    async registerToken(user, dto) {
        return this.pushNotificationsService.registerToken(user.id, dto);
    }
    async unregisterToken(user, dto) {
        return this.pushNotificationsService.unregisterToken(user.id, dto.token);
    }
};
exports.PushNotificationsController = PushNotificationsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Register push notification token' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Token registered successfully' }),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, register_token_dto_1.RegisterTokenDto]),
    __metadata("design:returntype", Promise)
], PushNotificationsController.prototype, "registerToken", null);
__decorate([
    (0, common_1.Delete)(),
    (0, swagger_1.ApiOperation)({ summary: 'Unregister push notification token' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Token unregistered successfully' }),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, unregister_token_dto_1.UnregisterTokenDto]),
    __metadata("design:returntype", Promise)
], PushNotificationsController.prototype, "unregisterToken", null);
exports.PushNotificationsController = PushNotificationsController = __decorate([
    (0, swagger_1.ApiTags)('Push Notifications'),
    (0, common_1.Controller)('api/push-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [push_notifications_service_1.PushNotificationsService])
], PushNotificationsController);
//# sourceMappingURL=push-notifications.controller.js.map