import dotenv from "dotenv";
dotenv.config();

import { Bot } from "./bot";
import { StartCommand } from "./commands/start.command";
import { BotConfig } from "./config/bot.config";
import { ProductsCommand } from "./commands/products.command";
import { ExitCommand } from "./commands/exit.command";
import { ProductsAddCommand } from "./commands/products.add.command";
import { ProductService } from "./storage/services/product.service";

const bot = new Bot(new BotConfig());
const productService = new ProductService();
bot.pushCommand(new StartCommand(bot.getBot()));
bot.pushCommand(new ProductsCommand(bot.getBot(), productService));
bot.pushCommand(new ProductsAddCommand(bot.getBot(), productService))
bot.pushCommand(new ExitCommand(bot.getBot()));
bot.start();