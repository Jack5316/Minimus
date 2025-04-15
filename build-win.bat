@echo off
echo Creating empty .next directory and trace file...
mkdir .next 2>nul
type nul > .next\trace

echo Running build...
npx prisma generate && npx next build

echo Build process completed.