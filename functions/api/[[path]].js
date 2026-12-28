import app from "../../worker/app.mjs";

export async function onRequest(context) {
  return app.fetch(context.request, context.env);
}