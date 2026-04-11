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
exports.PicksController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const picks_service_1 = require("./picks.service");
const pick_action_dto_1 = require("./dto/pick-action.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const get_user_decorator_1 = require("../auth/get-user.decorator");
let PicksController = class PicksController {
    picksService;
    constructor(picksService) {
        this.picksService = picksService;
    }
    async getPicks(user, minSuccessRate) {
        return this.picksService.getPicks(user.id, minSuccessRate);
    }
    async handlePickAction(user, pickId, dto) {
        return this.picksService.handlePickAction(user.id, pickId, dto.action);
    }
};
exports.PicksController = PicksController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get AI picks filtered by success rate' }),
    (0, swagger_1.ApiQuery)({ name: 'minSuccessRate', required: false, type: Number, description: 'Minimum success rate (default 65)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of AI picks' }),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Query)('minSuccessRate', new common_1.DefaultValuePipe(65), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], PicksController.prototype, "getPicks", null);
__decorate([
    (0, common_1.Post)(':id/action'),
    (0, swagger_1.ApiOperation)({ summary: 'Save or skip a pick' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Pick action recorded' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Pick not found' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Already acted on this pick' }),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, pick_action_dto_1.PickActionDto]),
    __metadata("design:returntype", Promise)
], PicksController.prototype, "handlePickAction", null);
exports.PicksController = PicksController = __decorate([
    (0, swagger_1.ApiTags)('AI Picks'),
    (0, common_1.Controller)('api/picks'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [picks_service_1.PicksService])
], PicksController);
//# sourceMappingURL=picks.controller.js.map