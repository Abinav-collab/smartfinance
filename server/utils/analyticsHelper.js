import Expense from "../models/Expense.js";
import Income from "../models/Income.js";
import mongoose from "mongoose";

export const buildAnalytics = async ({
  dataset,
  groupBy,
  userId,
}) => {
  let Model;

  switch (dataset) {
    case "expenses":
      Model = Expense;
      break;

    case "income":
      Model = Income;
      break;

    default:
      throw new Error("Invalid Dataset");
  }

  let groupField = "$category";

  if (dataset === "income")
    groupField = "$source";

  if (groupBy === "month")
    groupField = {
      $dateToString: {
        format: "%b",
        date: "$date",
      },
    };

  const data = await Model.aggregate([
    {
   $match: {
  user: new mongoose.Types.ObjectId(userId),
},
    },

    {
      $group: {
        _id: groupField,
        total: {
          $sum: "$amount",
        },
      },
    },

    {
      $sort: {
        _id: 1,
      },
    },
  ]);console.log("Analytics Data:", data);

  const total = data.reduce((sum, item) => sum + item.total, 0);

  const highest =
    data.length > 0
      ? Math.max(...data.map((x) => x.total))
      : 0;

  const average =
    data.length > 0
      ? total / data.length
      : 0;

  return {
    chartData: data.map((item) => ({
      name: item._id,
      value: item.total,
    })),

    stats: {
      total,
      highest,
      average,
    },
  };
};