import { Markup, Telegraf } from "telegraf";
import { Command } from "./command.abstract";
import { IBotContext } from "../types/context";
import { ProductCategories } from "../types/product.categories";
import { ProductService } from "../storage/services/product.service";

export class ProductsCommand extends Command {
    constructor(public bot: Telegraf<IBotContext>, private productService: ProductService) {
        super(bot);
    }

    private async showProductsByCategory(ctx: any, edit = false) {
        const category = ctx.session.currentCategory;

        if (!category) {
            ctx.reply("Категорія не обрана!");
            return;
        }

        const products = await this.productService.getAllProductsByCategory(category);
        if (!products.length) {
            ctx.reply("Товари даної категорії відсутні!");
            return;
        }

        if (ctx.session.productCounter >= products.length) ctx.session.productCounter = products.length - 1;
        if (ctx.session.productCounter < 0) ctx.session.productCounter = 0;

        const currentProduct = products[ctx.session.productCounter];

        const caption = `
📦 ${currentProduct.name}
📝 ${currentProduct.description}
💰 ${currentProduct.price} грн
📊 Кількість: ${currentProduct.count}
        `.trim();

        const reply_markup = {
            inline_keyboard: [
                [
                    { text: "⬅️", callback_data: "prev_product" },
                    { text: "➡️", callback_data: "next_product" }
                ],
                [
                    { text: "🛒 Купити", callback_data: `buy_${currentProduct.name}` }
                ],
                [
                    { text: "🔙 Назад", callback_data: "products_menu" }
                ]
            ]
        };

        if (edit) {
            await ctx.editMessageMedia(
                {
                    type: "photo",
                    media: currentProduct.photo,
                    caption,
                },
                { reply_markup }
            );
        } else {
            await ctx.replyWithPhoto(currentProduct.photo, { caption, reply_markup });
        }
    }

    handle(): void {
        this.bot.action("products_menu", (ctx) => {
            if (!this.isAuth(ctx)) {
                ctx.reply("Спочатку увійдіть до системи", Markup.removeKeyboard());
                return;
            }

            if (ctx.session.isAdmin) {
                ctx.editMessageText("Керуйте вашими товарами 🤲", Markup.inlineKeyboard([
                    [Markup.button.callback("Додати товар ➕", "add_product")],
                    [Markup.button.callback("Переглянути всі товари 🔄", "all_product")],
                    [Markup.button.callback("🔙 Назад", "main_menu")],
                ]));
            } else {
                ctx.editMessageText(
                    "Оберіть категорію товару",
                    Markup.inlineKeyboard([
                        [Markup.button.callback("🙆‍♂️ Чоловіки", "man_products")],
                        [Markup.button.callback("🙋‍♀️ Жінки", "woman_products")],
                        [Markup.button.callback("🔙 Назад", "main_menu")],
                    ])
                );
            }
        });

        this.bot.action("all_product", (ctx) => {
            ctx.editMessageText(
                "Оберіть категорію товару",
                Markup.inlineKeyboard([
                    [Markup.button.callback("🙆‍♂️ Чоловіки", "man_products_all")],
                    [Markup.button.callback("🙋‍♀️ Жінки", "woman_products_all")],
                    [Markup.button.callback("🔙 Назад", "main_menu_all")],
                ])
            );
        });

        this.bot.action("prev_product", async (ctx) => {
            ctx.session.productCounter--;
            await ctx.answerCbQuery();
            return this.showProductsByCategory(ctx, true); // edit
        });

        this.bot.action("next_product", async (ctx) => {
            ctx.session.productCounter++;
            await ctx.answerCbQuery();
            return this.showProductsByCategory(ctx, true); // edit
        });

        this.bot.action("man_products_all", async (ctx) => {
            ctx.session.currentCategory = ProductCategories.MAN;
            ctx.session.productCounter = 0;
            await ctx.answerCbQuery();
            return this.showProductsByCategory(ctx, true); // edit
        });

        this.bot.action("woman_products_all", async (ctx) => {
            ctx.session.currentCategory = ProductCategories.WOMAN;
            ctx.session.productCounter = 0;
            await ctx.answerCbQuery();
            return this.showProductsByCategory(ctx, true); // edit
        });

        this.bot.action("child_products_all", async (ctx) => {
            ctx.session.currentCategory = ProductCategories.CHILD;
            ctx.session.productCounter = 0;
            await ctx.answerCbQuery();
            return this.showProductsByCategory(ctx, true); // edit
        });

        this.bot.action("man_products", async (ctx) => {
            ctx.session.currentCategory = ProductCategories.MAN;
            ctx.session.productCounter = 0;
            await ctx.answerCbQuery();
            return this.showProductsByCategory(ctx, true); // edit
        });

        this.bot.action("woman_products", async (ctx) => {
            ctx.session.currentCategory = ProductCategories.WOMAN;
            ctx.session.productCounter = 0;
            await ctx.answerCbQuery();
            return this.showProductsByCategory(ctx, true); // edit
        });
    }
}