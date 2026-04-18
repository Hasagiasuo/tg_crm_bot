import { IConfig } from "./config.interface";

export class BotConfig implements IConfig {
    
    get(key: string): string {
        const res = process.env[key];
        if (!res) {
            throw new Error(".env не ініціалізовано")
        }
        return res;
    }
}