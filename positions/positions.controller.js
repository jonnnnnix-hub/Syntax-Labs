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
exports.PositionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const positions_service_1 = require("./positions.service");
const create_position_dto_1 = require("./dto/create-position.dto");
const update_position_dto_1 = require("./dto/update-position.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const get_user_decorator_1 = require("../auth/get-user.decorator");
let PositionsController = class PositionsController {
    positionsService;
    constructor(positionsService) {
        this.positionsService = positionsService;
    }
    async getPositions(user, status) {
        return this.positionsService.getPositions(user.id, status);
    }
    async createPosition(user, dto) {
        return this.positionsService.createPosition(user.id, dto);
    }
    async getPosition(user, positionId) {
        return this.positionsService.getPosition(user.id, positionId);
    }
    async updatePosition(user, positionId, dto) {
        return this.positionsService.updatePosition(user.id, positionId, dto);
    }
    async deletePosition(user, positionId) {
        return this.positionsService.deletePosition(user.id, positionId);
    }
};
exports.PositionsController = PositionsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get user positions' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, enum: ['active', 'closed'], description: 'Filter by position status' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of positions' }),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PositionsController.prototype, "getPositions", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create new position' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Position created' }),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_position_dto_1.CreatePositionDto]),
    __metadata("design:returntype", Promise)
], PositionsController.prototype, "createPosition", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get single position' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Position details' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Position not found' }),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PositionsController.prototype, "getPosition", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update position' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Position updated' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Position not found' }),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, update_position_dto_1.UpdatePositionDto]),
    __metadata("design:returntype", Promise)
], PositionsController.prototype, "updatePosition", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete position' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Position deleted' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Position not found' }),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], PositionsController.prototype, "deletePosition", null);
exports.PositionsController = PositionsController = __decorate([
    (0, swagger_1.ApiTags)('Positions'),
    (0, common_1.Controller)('api/positions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [positions_service_1.PositionsService])
], PositionsController);
//# sourceMappingURL=positions.controller.js.map