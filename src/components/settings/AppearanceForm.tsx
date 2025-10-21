
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useUser } from "@/context/UserContext"
import { useEffect } from "react"
import { cn } from "@/lib/utils"

const appearanceFormSchema = z.object({
  appTheme: z.enum(["novice", "warrior", "mage"]),
})

type AppearanceFormValues = z.infer<typeof appearanceFormSchema>

const themes = [
    { name: "novice", label: "Novice", level: 1, colors: "from-purple-500 to-indigo-500" },
    { name: "warrior", label: "Warrior", level: 10, colors: "from-red-500 to-orange-500" },
    { name: "mage", label: "Mage", level: 20, colors: "from-blue-500 to-cyan-500" },
];

export function AppearanceForm() {
  const { toast } = useToast()
  const { user } = useUser();

  const form = useForm<AppearanceFormValues>({
    resolver: zodResolver(appearanceFormSchema),
    defaultValues: {
      appTheme: "novice",
    },
  })

  // Set the theme based on user level
  useEffect(() => {
    if (user) {
        const availableThemes = themes.filter(t => user.level >= t.level);
        const highestTheme = availableThemes[availableThemes.length - 1];
        if (highestTheme) {
            form.setValue('appTheme', highestTheme.name as "novice" | "warrior" | "mage");
        }
    }
  }, [user, form]);
  
  const selectedAppTheme = form.watch('appTheme');
  
  useEffect(() => {
    document.body.classList.remove(...themes.map(t => `theme-${t.name}`));
    if (selectedAppTheme) {
      document.body.classList.add(`theme-${selectedAppTheme}`);
    }
  }, [selectedAppTheme]);


  function onSubmit(data: AppearanceFormValues) {
    document.body.classList.remove(...themes.map(t => `theme-${t.name}`));
    document.body.classList.add(`theme-${data.appTheme}`);

    toast({
      title: "Appearance settings updated",
      description: "Your preferences have been successfully updated.",
    })
  }

  return (
    <Card>
        <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
                Customize the look and feel of the app.
            </CardDescription>
        </CardHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-8">
                     <FormField
                        control={form.control}
                        name="appTheme"
                        render={({ field }) => (
                            <FormItem className="space-y-1">
                                <FormLabel>App Theme</FormLabel>
                                <FormDescription>
                                    Select your application theme. New themes unlock as you level up.
                                </FormDescription>
                                <FormMessage />
                                <RadioGroup
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    className="grid max-w-md grid-cols-1 pt-2 gap-4 sm:grid-cols-3"
                                >
                                    {themes.map(t => {
                                        const isUnlocked = user ? user.level >= t.level : false;
                                        return (
                                        <FormItem key={t.name}>
                                            <FormLabel className={cn(
                                                "[&:has([data-state=checked])>div]:border-primary",
                                                !isUnlocked && "cursor-not-allowed opacity-50"
                                            )}>
                                                <FormControl>
                                                    <RadioGroupItem value={t.name} className="sr-only" disabled={!isUnlocked}/>
                                                </FormControl>
                                                <div className={cn(
                                                    "items-center rounded-md border-2 border-muted p-1 hover:border-accent",
                                                    !isUnlocked && "hover:border-muted"
                                                )}>
                                                    <div className={cn(
                                                        "flex h-24 w-full items-center justify-center rounded-sm p-2 font-semibold text-white",
                                                        `bg-gradient-to-br ${t.colors}`
                                                    )}>
                                                        {t.label}
                                                    </div>
                                                </div>
                                                 <span className="block w-full p-2 text-center font-normal">
                                                    {isUnlocked ? 'Unlocked' : `Lvl ${t.level}`}
                                                </span>
                                            </FormLabel>
                                        </FormItem>
                                        )
                                    })}
                                </RadioGroup>
                            </FormItem>
                        )}
                    />
                </CardContent>
                 <CardFooter className="border-t px-6 py-4">
                    <Button type="submit">Update preferences</Button>
                </CardFooter>
            </form>
        </Form>
    </Card>
  )
}
