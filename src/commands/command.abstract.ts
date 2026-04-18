import { IBotContext } from "../types/context";
import { Telegraf } from "telegraf";

export abstract class Command {
    constructor(public bot: Telegraf<IBotContext>) {}
    abstract handle(): void;

    public isAuth(ctx: any): boolean {
        return ctx.session.phone !== null;
    }

    public updateIsAdmin(ctx: any) {
        ctx.session.isAdmin = ctx.session.phone === process.env["ADMIN_PHONE"]
    }
}