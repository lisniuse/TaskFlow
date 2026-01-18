"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateSectionDto = void 0;
const openapi = require("@nestjs/swagger");
class CreateSectionDto {
    name;
    teamId;
    static _OPENAPI_METADATA_FACTORY() {
        return { name: { required: true, type: () => String }, teamId: { required: true, type: () => Number } };
    }
}
exports.CreateSectionDto = CreateSectionDto;
//# sourceMappingURL=create-section.dto.js.map