import { eq, and, gt } from "drizzle-orm";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { COOKIE_NAME } from "../shared/const";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  codes: router({
    getActive: publicProcedure.query(() => db.getActiveCodes()),

    getValidCodes: publicProcedure.query(async () => {
      const codes = await db.getActiveCodes();
      return codes.map((c) => c.code);
    }),

    validateCode: publicProcedure
      .input(z.object({ code: z.string() }))
      .query(async ({ input }) => {
        const codeData = await db.getCodeByValue(input.code);
        if (!codeData) return { valid: false };
        const now = new Date();
        const isValid = codeData.isActive === 1 && codeData.expiresAt > now;
        return { valid: isValid, code: codeData };
      }),

    useCode: publicProcedure
      .input(z.object({ code: z.string() }))
      .mutation(async ({ input }) => {
        const codeData = await db.getCodeByValue(input.code);
        if (!codeData) return { success: false, message: "Code not found" };
        const now = new Date();
        if (codeData.isActive === 0 || codeData.expiresAt <= now) {
          return { success: false, message: "Code is not valid" };
        }
        // Mark code as used
        await db.activateCode(codeData.id, 0);
        return { success: true, message: "Code activated" };
      }),

    getMyCreated: protectedProcedure.query(({ ctx }) =>
      db.getUserCreatedCodes(ctx.user.id)
    ),

    generate: protectedProcedure
      .input(
        z.object({
          count: z.number().min(1).max(100),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const codes: string[] = [];
        const usedCodes = new Set<string>();

        while (codes.length < input.count) {
          const code = Math.floor(Math.random() * 900000 + 100000).toString();
          if (!usedCodes.has(code)) {
            codes.push(code);
            usedCodes.add(code);
          }
        }

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        await db.createMultipleActivationCodes(codes, expiresAt, ctx.user.id);

        return {
          success: true,
          codes,
          expiresAt,
        };
      }),

    getStats: protectedProcedure.query(() => db.getCodeStatistics()),

    delete: protectedProcedure
      .input(z.object({ codeId: z.number() }))
      .mutation(({ input }) => db.deleteCode(input.codeId)),
  }),
});

export type AppRouter = typeof appRouter;
