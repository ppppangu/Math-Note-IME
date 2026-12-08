#include <ApplicationServices/ApplicationServices.h>
#include <stdlib.h>
#include <unistd.h>

// Use native virtual key codes so the sequence passes through the real IME.
int main(int argc, char **argv) {
    if (argc < 3 || !CGPreflightPostEventAccess()) return 2;
    pid_t pid = (pid_t)atoi(argv[1]);
    if (pid <= 0) return 2;
    for (int i = 2; i < argc; i++) {
        CGKeyCode code = (CGKeyCode)atoi(argv[i]);
        for (int down = 1; down >= 0; down--) {
            CGEventRef event = CGEventCreateKeyboardEvent(NULL, code, down);
            if (!event) return 1;
            CGEventPostToPid(pid, event);
            CFRelease(event);
            usleep(12000);
        }
        usleep(52000);
    }
    return 0;
}
