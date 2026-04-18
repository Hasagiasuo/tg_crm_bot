import { Context } from "telegraf";
import { SessionDataType } from "./session";

export interface IBotContext extends Context {
    session: SessionDataType;
}
