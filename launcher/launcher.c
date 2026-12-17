/* DBDspin Windows x64 launcher. Opens local HTML in an Edge app window, if
   available; otherwise uses the system browser. No install or network calls.
   Windows build: x86_64-w64-mingw32-gcc -Os -municode -mwindows launcher.c -o DBDspin.exe -lshell32 -luser32
   Cross build without MinGW: see build_pe.py (GNU gcc / ld / objcopy). */
#ifdef _WIN32
#include <windows.h>
#include <shellapi.h>
#define moduleName GetModuleFileNameW
#define attributes GetFileAttributesW
#define shellRun ShellExecuteW
#define message MessageBoxW
#define terminate ExitProcess
#define findWindow FindWindowW
#define showWindowAsync ShowWindowAsync
#define sleepMs Sleep
typedef WCHAR W;
#else
typedef unsigned short W;
typedef unsigned int U32;
typedef unsigned long long UPTR;
extern U32 (*imp_GetModuleFileNameW)(void*,W*,U32);
extern U32 (*imp_GetFileAttributesW)(const W*);
extern UPTR (*imp_ShellExecuteW)(void*,const W*,const W*,const W*,const W*,int);
extern int (*imp_MessageBoxW)(void*,const W*,const W*,U32);
extern void (*imp_ExitProcess)(U32);
extern void* (*imp_FindWindowW)(const W*,const W*);
extern int (*imp_ShowWindowAsync)(void*,int);
extern void (*imp_Sleep)(U32);
#define moduleName imp_GetModuleFileNameW
#define attributes imp_GetFileAttributesW
#define shellRun imp_ShellExecuteW
#define message imp_MessageBoxW
#define terminate imp_ExitProcess
#define findWindow imp_FindWindowW
#define showWindowAsync imp_ShowWindowAsync
#define sleepMs imp_Sleep
#endif
#define CAP 32768
static W path[CAP], arguments[CAP];
static int append(W*dest, int n, const W*src) {
 while(*src && n<CAP-2) dest[n++]=*src++;
 dest[n]=0; return n;
}
static void run(void) {
 unsigned int len=moduleName(0,path,CAP);
 if(!len||len>=CAP-64){message(0,L"No se pudo obtener la ruta de DBDspin.",L"DBDspin",16);terminate(1);return;}
 int end=(int)len;
 while(end>0&&path[end-1]!='\\'&&path[end-1]!='/')end--;
 append(path,end,L"DBDspin.html");
 if(attributes(path)==0xffffffffu){message(0,L"Extrae todos los archivos del ZIP antes de abrir DBDspin.exe.",L"DBDspin",16);terminate(1);return;}
 int n=append(arguments,0,L"--start-maximized --app=\"file:///");
 for(int i=0;path[i]&&n<CAP-5;i++){
  W c=path[i]; if(c=='\\')c='/';
  if(c=='#')n=append(arguments,n,L"%23");
  else if(c=='%')n=append(arguments,n,L"%25");
  else if(c=='?')n=append(arguments,n,L"%3F");
  else arguments[n++]=c;
 }
 arguments[n++]='"';arguments[n]=0;
 if((unsigned long long)shellRun(0,L"open",L"msedge.exe",arguments,0,3)<=32){
  if((unsigned long long)shellRun(0,L"open",path,0,0,3)<=32){
   message(0,L"No se pudo abrir DBDspin. Abre DBDspin.html con un navegador.",L"DBDspin",16);terminate(1);return;
  }
 }
 /* Edge may restore its last window geometry despite the launch flag.
    Maximize only a window whose title is exactly the app's title.
    This leaves unrelated Edge windows alone. */
 for(int i=0;i<40;i++){
   void *app=findWindow(0,L"DBDspin");
   if(!app)app=findWindow(0,L"DBDspin - Microsoft Edge");
   if(app){showWindowAsync(app,3);break;}
   sleepMs(100);
 }
 terminate(0);
}
#ifdef _WIN32
int WINAPI wWinMain(HINSTANCE a,HINSTANCE b,PWSTR c,int d){(void)a;(void)b;(void)c;(void)d;run();return 0;}
#else
void start(void){run();}
#endif
