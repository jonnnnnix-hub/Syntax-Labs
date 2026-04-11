import { IsString, IsNotEmpty, IsIn } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class RegisterTokenDto {
  @ApiProperty({ example: "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]" })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({ example: "ios", enum: ["ios", "android", "web"] })
  @IsString()
  @IsNotEmpty()
  @IsIn(["ios", "android", "web"])
  platform: "ios" | "android" | "web";
}
