#include <iostream>
#include <string>
using namespace std;

int main(){string s="\xEF\xBB\xBF";cout<<s.size()<<" "<<(s==string("﻿"));return 0;}
