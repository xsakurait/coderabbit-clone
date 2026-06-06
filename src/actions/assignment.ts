"use server";

import { prisma } from "@/lib/prisma";

export async function fetchRandomAssignment() {
  let assignment = await prisma.assignment.findFirst();
  
  if (!assignment) {
    assignment = await prisma.assignment.create({
      data: {
        title: "書籍管理システムの設計",
        description: "本システムは、図書館などで書籍の貸出・返却・蔵書管理を行うシステムです。業務フロー、機能一覧表、ネットワーク構成図、テーブル定義、ER図、画面レイアウト、帳票レイアウト、機能設計書、データベースの物理設計書を作成してください。",
      }
    });
  }

  return assignment;
}
